import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { mockSagerData } from '../data/mock-sager-data';
import type {
  CleaningHistory,
  ExitRequest,
  ExitTypeRule,
  Resident,
  RollCallStatus,
  Room,
  SagerDataset,
  Supervisor,
  WarningNotice,
} from '../models/sager.models';
import { parseDemoDate } from '../../shared/utils/text';

const ROLLCALL_AT = new Date('2026-04-29T22:30:00');

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

@Injectable({ providedIn: 'root' })
export class SagerDataService {
  private readonly dataState = new BehaviorSubject<SagerDataset>(clone(mockSagerData));
  readonly data$ = this.dataState.asObservable();

  get snapshot(): SagerDataset {
    return this.dataState.value;
  }

  getBlocks() {
    return this.select((data) => data.blocks);
  }

  getResidents() {
    return this.select((data) => data.residents);
  }

  getRooms() {
    return this.select((data) => data.rooms);
  }

  getSupervisors() {
    return this.select((data) => data.supervisors);
  }

  getExitRequests() {
    return this.select((data) => data.exitRequests);
  }

  getWarnings() {
    return this.select((data) => data.warnings);
  }

  getNotices() {
    return this.select((data) => data.notices);
  }

  getRollCallToday() {
    return this.select((data) => data.rollCallToday);
  }

  getCleaningHistory() {
    return this.select((data) => data.cleaningHistory);
  }

  getExitTypes(): string[] {
    return Object.keys(this.snapshot.exitTypeRules);
  }

  getExitRule(type: string): ExitTypeRule {
    return (
      this.snapshot.exitTypeRules[type] ?? {
        label: type,
        summary: '',
        authorization: 'Notificação operacional',
        channels: ['WhatsApp'],
        needsFamilyAuthorization: false,
      }
    );
  }

  residentFor(residentId: number): Resident | undefined {
    return this.snapshot.residents.find((resident) => resident.id === residentId);
  }

  approvedExitForResident(residentId: number, date = ROLLCALL_AT): ExitRequest | undefined {
    return this.snapshot.exitRequests.find(
      (request) =>
        request.residentId === residentId &&
        request.status === 'Aprovada' &&
        parseDemoDate(request.out) <= date &&
        parseDemoDate(request.back) >= date,
    );
  }

  saveResident(resident: Partial<Resident>): void {
    this.update((data) => {
      if (resident.id) {
        data.residents = data.residents.map((item) => (item.id === resident.id ? { ...item, ...resident } as Resident : item));
        return data;
      }

      const nextId = Math.max(...data.residents.map((item) => item.id)) + 1;
      const name = resident.name || 'Novo residente';
      data.residents = [
        ...data.residents,
        {
          id: nextId,
          name,
          room: resident.room || data.rooms[0]?.number || '',
          block: resident.block || data.rooms[0]?.block || '',
          course: resident.course || '',
          year: resident.year || '',
          age: resident.age || 18,
          minor: !!resident.minor,
          photo: resident.photo || this.initials(name),
          status: resident.status || 'Presente',
          warnings: resident.warnings || 0,
          score: resident.score || 8,
          rank: resident.rank || data.residents.length + 1,
          phone: resident.phone || '',
          email: resident.email || '',
          responsible: resident.responsible || '—',
          medical: resident.medical || 'Nenhuma observação',
          since: resident.since || new Date().toISOString().slice(0, 10),
          lastWarning: resident.lastWarning || null,
        },
      ];
      return data;
    });
  }

  saveSupervisor(supervisor: Partial<Supervisor>): void {
    this.update((data) => {
      if (supervisor.id) {
        data.supervisors = data.supervisors.map((item) =>
          item.id === supervisor.id ? ({ ...item, ...supervisor } as Supervisor) : item,
        );
        return data;
      }

      const nextId = Math.max(...data.supervisors.map((item) => item.id)) + 1;
      data.supervisors = [
        ...data.supervisors,
        {
          id: nextId,
          name: supervisor.name || 'Novo supervisor',
          email: supervisor.email || '',
          phone: supervisor.phone || '',
          shift: supervisor.shift || 'Diurno',
          since: supervisor.since || new Date().toISOString().slice(0, 10),
          active: supervisor.active ?? true,
        },
      ];
      return data;
    });
  }

  removeSupervisor(supervisorId: number): void {
    this.update((data) => {
      data.supervisors = data.supervisors.filter((supervisor) => supervisor.id !== supervisorId);
      return data;
    });
  }

  saveRoom(room: Partial<Room>): void {
    this.update((data) => {
      if (room.id) {
        data.rooms = data.rooms.map((item) => (item.id === room.id ? ({ ...item, ...room } as Room) : item));
        return data;
      }

      const nextId = Math.max(...data.rooms.map((item) => item.id)) + 1;
      data.rooms = [
        ...data.rooms,
        {
          id: nextId,
          number: room.number || 'Novo quarto',
          block: room.block || data.blocks[0]?.id || '',
          capacity: room.capacity || 4,
          occupants: room.occupants || 0,
          score: room.score || 8,
          lastClean: room.lastClean || new Date().toISOString().slice(0, 10),
          floor: room.floor || '1º piso',
        },
      ];
      return data;
    });
  }

  approveExitRequest(id: number): void {
    this.updateExitRequest(id, {
      status: 'Aprovada',
      decidedBy: 'Lúcia Pacheco',
      decidedAt: '2026-04-29 22:10',
    });
  }

  rejectExitRequest(id: number, reasonReject: string): void {
    this.updateExitRequest(id, {
      status: 'Rejeitada',
      reasonReject: reasonReject || 'Sem motivo informado',
      decidedBy: 'Lúcia Pacheco',
      decidedAt: '2026-04-29 22:10',
    });
  }

  createExitRequest(request: Pick<ExitRequest, 'type' | 'out' | 'back' | 'reason'>, resident: Resident): void {
    this.update((data) => {
      const nextId = Math.max(...data.exitRequests.map((item) => item.id)) + 1;
      data.exitRequests = [
        {
          id: nextId,
          residentId: resident.id,
          residentName: resident.name,
          room: resident.room,
          type: request.type,
          out: request.out,
          back: request.back,
          reason: request.reason,
          status: 'Pendente',
          created: new Date().toISOString().slice(0, 16).replace('T', ' '),
          responsibleConfirmed: false,
        },
        ...data.exitRequests,
      ];
      return data;
    });
  }

  submitRollCall(statuses: Record<number, RollCallStatus>): void {
    this.update((data) => {
      data.rollCallToday = data.rollCallToday.map((entry) => ({
        ...entry,
        status: statuses[entry.residentId] ?? entry.status,
      }));
      return data;
    });
  }

  saveCleaningEvaluation(room: Room, scores: Pick<CleaningHistory, 'organization' | 'hygiene' | 'beds'>, note: string): number {
    const score = Number(((scores.organization + scores.hygiene + scores.beds) / 3).toFixed(1));
    this.update((data) => {
      const nextId = Math.max(...data.cleaningHistory.map((item) => item.id)) + 1;
      data.cleaningHistory = [
        {
          id: nextId,
          room: room.number,
          date: new Date().toISOString().slice(0, 10),
          organization: scores.organization,
          hygiene: scores.hygiene,
          beds: scores.beds,
          score,
          supervisor: 'Lúcia Pacheco',
          note,
        },
        ...data.cleaningHistory,
      ];
      data.rooms = data.rooms.map((item) =>
        item.id === room.id ? { ...item, score, lastClean: new Date().toISOString().slice(0, 10) } : item,
      );
      return data;
    });
    return score;
  }

  markWarningRead(id: number): WarningNotice | undefined {
    let updated: WarningNotice | undefined;
    this.update((data) => {
      data.warnings = data.warnings.map((warning) => {
        if (warning.id !== id) return warning;
        updated = { ...warning, read: true };
        return updated;
      });
      return data;
    });
    return updated;
  }

  private updateExitRequest(id: number, changes: Partial<ExitRequest>): void {
    this.update((data) => {
      data.exitRequests = data.exitRequests.map((request) =>
        request.id === id ? ({ ...request, ...changes } as ExitRequest) : request,
      );
      return data;
    });
  }

  private update(mutator: (data: SagerDataset) => SagerDataset): void {
    this.dataState.next(mutator(clone(this.snapshot)));
  }

  private select<T>(selector: (data: SagerDataset) => T): Observable<T> {
    return this.data$.pipe(map(selector));
  }

  private initials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }
}

