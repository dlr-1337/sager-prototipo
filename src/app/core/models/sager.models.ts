export type UserRole = 'gestor' | 'supervisor' | 'residente';

export interface DemoAccount {
  email: string;
  name: string;
  role: UserRole;
}

export interface AuthUser {
  name: string;
  email: string;
  role: UserRole;
}

export interface Block {
  id: string;
  name: string;
  gender: 'Masculino' | 'Feminino';
  rooms: number;
  label: string;
}

export interface Resident {
  id: number;
  name: string;
  room: string;
  block: string;
  course: string;
  year: string;
  age: number;
  minor: boolean;
  photo: string;
  status: ResidentStatus;
  warnings: number;
  score: number;
  rank: number;
  phone: string;
  email: string;
  responsible: string;
  medical: string;
  since: string;
  lastWarning: string | null;
}

export type ResidentStatus = 'Presente' | 'Ausente justificado' | 'Ausente sem justificativa';

export interface Room {
  id: number;
  number: string;
  block: string;
  capacity: number;
  occupants: number;
  score: number;
  lastClean: string;
  floor: string;
}

export interface Supervisor {
  id: number;
  name: string;
  email: string;
  phone: string;
  shift: 'Diurno' | 'Noturno' | 'Integral';
  since: string;
  active: boolean;
}

export interface ExitTypeRule {
  label: string;
  summary: string;
  authorization: string;
  channels: string[];
  needsFamilyAuthorization: boolean;
}

export type ExitStatus = 'Pendente' | 'Aprovada' | 'Rejeitada' | 'Expirada';

export interface ExitRequest {
  id: number;
  residentId: number;
  residentName: string;
  room: string;
  type: string;
  out: string;
  back: string;
  reason: string;
  status: ExitStatus;
  created: string;
  responsibleConfirmed?: boolean;
  documentSigned?: boolean;
  callConfirmed?: boolean;
  decidedBy?: string;
  decidedAt?: string;
  reasonReject?: string;
}

export interface WarningNotice {
  id: number;
  residentId: number;
  residentName: string;
  date: string;
  level: 'Leve' | 'Média' | 'Grave';
  reason: string;
  description: string;
  read: boolean;
  supervisor: string;
}

export interface Notice {
  id: number;
  date: string;
  title: string;
  body: string;
  category: string;
}

export interface CleaningHistory {
  id: number;
  room: string;
  date: string;
  organization: number;
  hygiene: number;
  beds: number;
  score: number;
  supervisor: string;
  note: string;
}

export interface RollCallEntry {
  residentId: number;
  name: string;
  room: string;
  block: string;
  status: RollCallStatus;
}

export type RollCallStatus = 'presente' | 'ausente' | null;

export interface SagerDataset {
  blocks: Block[];
  residents: Resident[];
  rooms: Room[];
  supervisors: Supervisor[];
  exitTypeRules: Record<string, ExitTypeRule>;
  exitRequests: ExitRequest[];
  warnings: WarningNotice[];
  notices: Notice[];
  cleaningHistory: CleaningHistory[];
  rollCallToday: RollCallEntry[];
}

