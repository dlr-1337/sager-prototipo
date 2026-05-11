import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import type {
  AuthUser,
  CleaningEvaluationPayload,
  CleaningHistory,
  ExitRequest,
  ExitRequestPayload,
  LoginRequest,
  LoginResponse,
  RejectExitRequestPayload,
  Resident,
  ResidentPayload,
  RollCallEntry,
  Room,
  RoomPayload,
  SubmitRollCallPayload,
  Supervisor,
  SupervisorPayload,
  UserRole,
  WarningNotice,
} from '../models';
import { MOCK_STORE_KEY, createMockDatabase, type MockDatabase } from './mock-data';

const USER_KEY = 'sager.auth.user';
interface MockHandlerResult {
  body: unknown;
  status?: number;
}

class MockApiException extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export const mockApiInterceptor: HttpInterceptorFn = (request, next) => {
  if (!environment.mockApi) {
    return next(request);
  }

  const path = apiPath(request.url);
  if (!path) {
    return next(request);
  }

  try {
    const result = handleMockRequest(request.method.toUpperCase(), path, request.body);
    return of(new HttpResponse({ status: result.status ?? 200, body: clone(result.body) }));
  } catch (error) {
    const apiError = error instanceof MockApiException ? error : new MockApiException(500, 'Erro interno da API mockada');
    return throwError(
      () =>
        new HttpErrorResponse({
          status: apiError.status,
          statusText: apiError.message,
          error: { message: apiError.message },
          url: request.url,
        }),
    );
  }
};

function handleMockRequest(method: string, path: string, body: unknown): MockHandlerResult {
  if (method === 'POST' && path === '/auth/login') {
    return ok(login(bodyAs<LoginRequest>(body)));
  }

  const db = readDatabase();

  if (method === 'GET' && path === '/blocks') return ok(db.blocks);
  if (method === 'GET' && path === '/notices') return ok(db.notices);
  if (method === 'GET' && path === '/exit-type-rules') return ok(db.exitTypeRules);

  if (path.startsWith('/residents')) return residentsRoute(db, method, path, body);
  if (path.startsWith('/rooms')) return roomsRoute(db, method, path, body);
  if (path.startsWith('/supervisors')) return supervisorsRoute(db, method, path, body);
  if (path.startsWith('/exit-requests')) return exitRequestsRoute(db, method, path, body);
  if (path.startsWith('/warnings')) return warningsRoute(db, method, path);
  if (path.startsWith('/cleaning')) return cleaningRoute(db, method, path, body);
  if (path.startsWith('/roll-call')) return rollCallRoute(db, method, path, body);

  throw new MockApiException(404, `Endpoint mockado não encontrado: ${method} ${path}`);
}

function residentsRoute(db: MockDatabase, method: string, path: string, body: unknown): MockHandlerResult {
  if (method === 'GET' && path === '/residents') return ok(db.residents);
  if (method === 'GET' && path === '/residents/me') return ok(currentResident(db));

  const idMatch = path.match(/^\/residents\/(\d+)$/);
  if (method === 'POST' && path === '/residents') {
    const created = createResident(db, bodyAs<ResidentPayload>(body));
    saveDatabase(db);
    return ok(created, 201);
  }
  if (method === 'PUT' && idMatch) {
    const updated = updateResident(db, Number(idMatch[1]), bodyAs<ResidentPayload>(body));
    saveDatabase(db);
    return ok(updated);
  }

  throw new MockApiException(404, `Endpoint de residentes não encontrado: ${method} ${path}`);
}

function roomsRoute(db: MockDatabase, method: string, path: string, body: unknown): MockHandlerResult {
  if (method === 'GET' && path === '/rooms') return ok(db.rooms);

  const idMatch = path.match(/^\/rooms\/(\d+)$/);
  if (method === 'POST' && path === '/rooms') {
    const created = createRoom(db, bodyAs<RoomPayload>(body));
    saveDatabase(db);
    return ok(created, 201);
  }
  if (method === 'PUT' && idMatch) {
    const updated = updateRoom(db, Number(idMatch[1]), bodyAs<RoomPayload>(body));
    saveDatabase(db);
    return ok(updated);
  }

  throw new MockApiException(404, `Endpoint de quartos não encontrado: ${method} ${path}`);
}

function supervisorsRoute(db: MockDatabase, method: string, path: string, body: unknown): MockHandlerResult {
  if (method === 'GET' && path === '/supervisors') return ok(db.supervisors);

  const idMatch = path.match(/^\/supervisors\/(\d+)$/);
  if (method === 'POST' && path === '/supervisors') {
    const created = createSupervisor(db, bodyAs<SupervisorPayload>(body));
    saveDatabase(db);
    return ok(created, 201);
  }
  if (method === 'PUT' && idMatch) {
    const updated = updateSupervisor(db, Number(idMatch[1]), bodyAs<SupervisorPayload>(body));
    saveDatabase(db);
    return ok(updated);
  }
  if (method === 'DELETE' && idMatch) {
    db.supervisors = db.supervisors.filter((supervisor) => supervisor.id !== Number(idMatch[1]));
    saveDatabase(db);
    return ok(null, 204);
  }

  throw new MockApiException(404, `Endpoint de supervisores não encontrado: ${method} ${path}`);
}

function exitRequestsRoute(db: MockDatabase, method: string, path: string, body: unknown): MockHandlerResult {
  if (method === 'GET' && path === '/exit-requests') return ok(db.exitRequests);
  if (method === 'GET' && path === '/exit-requests/mine') {
    const residentId = currentResidentId(db);
    return ok(db.exitRequests.filter((request) => request.residentId === residentId));
  }
  if (method === 'POST' && path === '/exit-requests') {
    const created = createExitRequest(db, bodyAs<ExitRequestPayload>(body));
    saveDatabase(db);
    return ok(created, 201);
  }

  const approveMatch = path.match(/^\/exit-requests\/(\d+)\/approve$/);
  if (method === 'PATCH' && approveMatch) {
    const updated = decideExitRequest(db, Number(approveMatch[1]), 'Aprovada');
    saveDatabase(db);
    return ok(updated);
  }

  const rejectMatch = path.match(/^\/exit-requests\/(\d+)\/reject$/);
  if (method === 'PATCH' && rejectMatch) {
    const payload = bodyAs<RejectExitRequestPayload>(body);
    const updated = decideExitRequest(db, Number(rejectMatch[1]), 'Rejeitada', payload.reasonReject || 'Sem motivo informado');
    saveDatabase(db);
    return ok(updated);
  }

  throw new MockApiException(404, `Endpoint de saídas não encontrado: ${method} ${path}`);
}

function warningsRoute(db: MockDatabase, method: string, path: string): MockHandlerResult {
  if (method === 'GET' && path === '/warnings') return ok(db.warnings);
  if (method === 'GET' && path === '/warnings/mine') {
    const residentId = currentResidentId(db);
    return ok(db.warnings.filter((warning) => warning.residentId === residentId));
  }

  const readMatch = path.match(/^\/warnings\/(\d+)\/read$/);
  if (method === 'PATCH' && readMatch) {
    const updated = markWarningRead(db, Number(readMatch[1]));
    saveDatabase(db);
    return ok(updated);
  }

  throw new MockApiException(404, `Endpoint de advertências não encontrado: ${method} ${path}`);
}

function cleaningRoute(db: MockDatabase, method: string, path: string, body: unknown): MockHandlerResult {
  if (method === 'GET' && path === '/cleaning/history') return ok(db.cleaningHistory);
  if (method === 'POST' && path === '/cleaning/evaluations') {
    const created = createCleaningEvaluation(db, bodyAs<CleaningEvaluationPayload>(body));
    saveDatabase(db);
    return ok(created, 201);
  }

  throw new MockApiException(404, `Endpoint de limpeza não encontrado: ${method} ${path}`);
}

function rollCallRoute(db: MockDatabase, method: string, path: string, body: unknown): MockHandlerResult {
  if (method === 'GET' && path === '/roll-call/today') return ok(todayRollCall(db));
  if (method === 'POST' && path === '/roll-call/today') {
    const payload = bodyAs<SubmitRollCallPayload>(body);
    db.rollCallStatuses = { ...db.rollCallStatuses, ...payload.statuses };
    saveDatabase(db);
    return ok(null, 204);
  }

  throw new MockApiException(404, `Endpoint de chamada não encontrado: ${method} ${path}`);
}

function login(credentials: LoginRequest): LoginResponse {
  const db = readDatabase();
  const email = credentials.email.trim().toLowerCase();
  const role = roleForEmail(email);
  const user = demoUser(db, role, email);

  return {
    token: `mock-token-${role}`,
    user,
  };
}

function roleForEmail(email: string): UserRole {
  if (email === 'lucia.pacheco@ifgoiano.edu.br') return 'supervisor';
  if (email === 'ana.silva@estudante.ifgoiano.edu.br') return 'residente';
  if (email === 'ana.coordenadora@ifgoiano.edu.br') return 'gestor';
  if (email.includes('supervisor')) return 'supervisor';
  if (email.includes('residente') || email.includes('resident')) return 'residente';
  return 'gestor';
}

function demoUser(db: MockDatabase, role: UserRole, email: string): AuthUser {
  if (role === 'residente') {
    const resident = db.residents.find((item) => item.email.toLowerCase() === email) ?? db.residents[0];
    return { id: resident.id, name: resident.name, email: resident.email, role };
  }

  if (role === 'supervisor') {
    const supervisor = db.supervisors.find((item) => item.email.toLowerCase() === email) ?? db.supervisors[1] ?? db.supervisors[0];
    return { id: supervisor.id, name: supervisor.name, email: supervisor.email, role };
  }

  return { id: 'gestor-demo', name: 'Ana Coordenadora', email: email || 'ana.coordenadora@ifgoiano.edu.br', role };
}

function currentResident(db: MockDatabase): Resident {
  return db.residents.find((resident) => resident.id === currentResidentId(db)) ?? db.residents[0];
}

function currentResidentId(db: MockDatabase): number {
  const user = currentUser();
  if (user?.role === 'residente') {
    const id = Number(user.id);
    if (db.residents.some((resident) => resident.id === id)) return id;
  }
  return 1;
}

function currentSupervisorName(): string {
  const user = currentUser();
  return user?.role === 'supervisor' ? user.name : 'Supervisor Demo';
}

function currentUser(): AuthUser | null {
  if (!hasStorage()) return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

function createResident(db: MockDatabase, payload: ResidentPayload): Resident {
  const name = payload.name?.trim() || 'Novo Residente';
  const roomNumber = payload.room || db.rooms[0]?.number || '';
  const room = db.rooms.find((item) => item.number === roomNumber);
  const age = Number(payload.age ?? 18);
  const created: Resident = {
    id: nextId(db.residents),
    name,
    room: roomNumber,
    block: room?.block ?? payload.block ?? '',
    course: payload.course || 'Curso não informado',
    year: payload.year || 'Período não informado',
    age,
    minor: age < 18,
    photo: payload.photo || initials(name),
    status: payload.status ?? 'Presente',
    warnings: payload.warnings ?? 0,
    score: payload.score ?? 8,
    rank: 0,
    phone: payload.phone || '(64) 99920-0000',
    email: payload.email || `residente${Date.now()}@ifgoiano.edu.br`,
    responsible: payload.responsible || '',
    medical: payload.medical || 'Sem observacoes registradas.',
    since: payload.since || todayDate(),
    lastWarning: payload.lastWarning ?? null,
  };

  db.residents = [...db.residents, created];
  recalculateDerived(db);
  return created;
}

function updateResident(db: MockDatabase, id: number, payload: ResidentPayload): Resident {
  const resident = db.residents.find((item) => item.id === id);
  if (!resident) throw new MockApiException(404, 'Residente não encontrado');

  const name = payload.name?.trim() || resident.name;
  const roomNumber = payload.room ?? resident.room;
  const room = db.rooms.find((item) => item.number === roomNumber);
  const age = Number(payload.age ?? resident.age);
  const updated: Resident = {
    ...resident,
    ...payload,
    name,
    room: roomNumber,
    block: room?.block ?? payload.block ?? resident.block,
    age,
    minor: age < 18,
    photo: payload.photo || initials(name),
  };

  db.residents = db.residents.map((item) => (item.id === id ? updated : item));
  recalculateDerived(db);
  return updated;
}

function createRoom(db: MockDatabase, payload: RoomPayload): Room {
  const created: Room = {
    id: nextId(db.rooms),
    number: payload.number || `Novo-${nextId(db.rooms)}`,
    block: payload.block || db.blocks[0]?.id || '',
    capacity: Number(payload.capacity ?? 4),
    occupants: 0,
    score: payload.score ?? 8,
    lastClean: payload.lastClean || todayDate(),
    floor: payload.floor || '1o andar',
  };

  db.rooms = [...db.rooms, created];
  recalculateDerived(db);
  return created;
}

function updateRoom(db: MockDatabase, id: number, payload: RoomPayload): Room {
  const room = db.rooms.find((item) => item.id === id);
  if (!room) throw new MockApiException(404, 'Quarto não encontrado');

  const updated: Room = { ...room, ...payload, capacity: Number(payload.capacity ?? room.capacity) };
  if (payload.number && payload.number !== room.number) {
    db.residents = db.residents.map((resident) =>
      resident.room === room.number ? { ...resident, room: payload.number ?? resident.room, block: updated.block } : resident,
    );
  }
  if (payload.block && payload.block !== room.block) {
    db.residents = db.residents.map((resident) => (resident.room === updated.number ? { ...resident, block: payload.block ?? resident.block } : resident));
  }

  db.rooms = db.rooms.map((item) => (item.id === id ? updated : item));
  recalculateDerived(db);
  return updated;
}

function createSupervisor(db: MockDatabase, payload: SupervisorPayload): Supervisor {
  const created: Supervisor = {
    id: nextId(db.supervisors),
    name: payload.name || 'Novo Supervisor',
    email: payload.email || `supervisor${Date.now()}@ifgoiano.edu.br`,
    phone: payload.phone || '(64) 99911-0000',
    shift: payload.shift ?? 'Diurno',
    since: payload.since || todayDate(),
    active: payload.active ?? true,
  };

  db.supervisors = [...db.supervisors, created];
  return created;
}

function updateSupervisor(db: MockDatabase, id: number, payload: SupervisorPayload): Supervisor {
  const supervisor = db.supervisors.find((item) => item.id === id);
  if (!supervisor) throw new MockApiException(404, 'Supervisor não encontrado');

  const updated: Supervisor = { ...supervisor, ...payload };
  db.supervisors = db.supervisors.map((item) => (item.id === id ? updated : item));
  return updated;
}

function createExitRequest(db: MockDatabase, payload: ExitRequestPayload): ExitRequest {
  const resident = currentResident(db);
  const rule = db.exitTypeRules.find((item) => item.label === payload.type);
  const created: ExitRequest = {
    id: nextId(db.exitRequests),
    residentId: resident.id,
    residentName: resident.name,
    room: resident.room,
    type: payload.type || db.exitTypeRules[0]?.label || 'Saida rapida',
    out: payload.out,
    back: payload.back,
    reason: payload.reason || 'Sem motivo informado',
    status: 'Pendente',
    created: nowDateTime(),
    responsibleConfirmed: !(rule?.needsFamilyAuthorization ?? false),
    documentSigned: false,
    callConfirmed: false,
  };

  db.exitRequests = [created, ...db.exitRequests];
  return created;
}

function decideExitRequest(db: MockDatabase, id: number, status: Extract<ExitRequest['status'], 'Aprovada' | 'Rejeitada'>, reasonReject?: string): ExitRequest {
  const request = db.exitRequests.find((item) => item.id === id);
  if (!request) throw new MockApiException(404, 'Solicitação de saída não encontrada');

  const updated: ExitRequest = {
    ...request,
    status,
    decidedBy: currentSupervisorName(),
    decidedAt: nowDateTime(),
    callConfirmed: status === 'Aprovada',
    reasonReject: status === 'Rejeitada' ? reasonReject : undefined,
  };

  db.exitRequests = db.exitRequests.map((item) => (item.id === id ? updated : item));
  return updated;
}

function markWarningRead(db: MockDatabase, id: number): WarningNotice {
  const warning = db.warnings.find((item) => item.id === id);
  if (!warning) throw new MockApiException(404, 'Advertência não encontrada');

  const updated = { ...warning, read: true };
  db.warnings = db.warnings.map((item) => (item.id === id ? updated : item));
  return updated;
}

function createCleaningEvaluation(db: MockDatabase, payload: CleaningEvaluationPayload): CleaningHistory {
  const room = db.rooms.find((item) => item.id === payload.roomId);
  if (!room) throw new MockApiException(404, 'Quarto não encontrado');

  const created: CleaningHistory = {
    id: nextId(db.cleaningHistory),
    room: room.number,
    date: todayDate(),
    organization: Number(payload.organization),
    hygiene: Number(payload.hygiene),
    beds: Number(payload.beds),
    score: Number(((Number(payload.organization) + Number(payload.hygiene) + Number(payload.beds)) / 3).toFixed(1)),
    supervisor: currentSupervisorName(),
    note: payload.note || 'Sem observacoes.',
  };

  db.cleaningHistory = [created, ...db.cleaningHistory];
  db.rooms = db.rooms.map((item) => (item.id === room.id ? { ...item, score: created.score, lastClean: created.date } : item));
  return created;
}

function todayRollCall(db: MockDatabase): RollCallEntry[] {
  return db.residents
    .filter((resident) => resident.minor)
    .map((resident) => ({
      residentId: resident.id,
      name: resident.name,
      room: resident.room,
      block: resident.block,
      status: db.rollCallStatuses[resident.id] ?? null,
    }));
}

function readDatabase(): MockDatabase {
  if (!hasStorage()) {
    return recalculateDerived(createMockDatabase());
  }

  const raw = localStorage.getItem(MOCK_STORE_KEY);
  if (!raw) {
    const seeded = recalculateDerived(createMockDatabase());
    saveDatabase(seeded);
    return seeded;
  }

  try {
    const db = JSON.parse(raw) as MockDatabase;
    if (!isUsableDatabase(db)) {
      const seeded = recalculateDerived(createMockDatabase());
      saveDatabase(seeded);
      return seeded;
    }
    const normalized = recalculateDerived(db);
    saveDatabase(normalized);
    return normalized;
  } catch {
    const seeded = recalculateDerived(createMockDatabase());
    saveDatabase(seeded);
    return seeded;
  }
}

function saveDatabase(db: MockDatabase): void {
  if (!hasStorage()) return;
  localStorage.setItem(MOCK_STORE_KEY, JSON.stringify(recalculateDerived(db)));
}

function isUsableDatabase(db: Partial<MockDatabase>): db is MockDatabase {
  return (
    Array.isArray(db.blocks) &&
    db.blocks.length > 0 &&
    Array.isArray(db.rooms) &&
    db.rooms.length > 0 &&
    Array.isArray(db.residents) &&
    db.residents.length > 0 &&
    Array.isArray(db.supervisors) &&
    db.supervisors.length > 0 &&
    Array.isArray(db.exitTypeRules) &&
    db.exitTypeRules.length > 0 &&
    Array.isArray(db.exitRequests) &&
    Array.isArray(db.warnings) &&
    Array.isArray(db.notices) &&
    Array.isArray(db.cleaningHistory) &&
    typeof db.rollCallStatuses === 'object' &&
    db.rollCallStatuses !== null
  );
}

function recalculateDerived(db: MockDatabase): MockDatabase {
  db.blocks.forEach((block) => {
    block.rooms = db.rooms.filter((room) => room.block === block.id).length;
  });

  db.rooms.forEach((room) => {
    room.occupants = db.residents.filter((resident) => resident.room === room.number).length;
  });

  [...db.residents]
    .sort((left, right) => right.score - left.score || left.name.localeCompare(right.name))
    .forEach((resident, index) => {
      resident.rank = index + 1;
    });

  return db;
}

function apiPath(url: string): string | null {
  const parsed = new URL(url, 'http://localhost');
  if (!parsed.pathname.startsWith(environment.apiBaseUrl)) return null;

  const path = parsed.pathname.slice(environment.apiBaseUrl.length);
  return path || '/';
}

function ok(body: unknown, status = 200): MockHandlerResult {
  return { body, status };
}

function bodyAs<T>(body: unknown): T {
  return body as T;
}

function clone<T>(value: T): T {
  if (value === null || value === undefined) return value;
  return JSON.parse(JSON.stringify(value)) as T;
}

function nextId(items: Array<{ id: number }>): number {
  return Math.max(0, ...items.map((item) => item.id)) + 1;
}

function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function nowDateTime(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 16);
}

function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function hasStorage(): boolean {
  return typeof localStorage !== 'undefined';
}
