export type ResidentStatus = 'Presente' | 'Ausente justificado' | 'Ausente sem justificativa';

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

export type ResidentPayload = Partial<Omit<Resident, 'id'>>;

