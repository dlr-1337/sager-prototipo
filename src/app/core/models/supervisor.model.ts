export interface Supervisor {
  id: number;
  name: string;
  email: string;
  phone: string;
  shift: 'Diurno' | 'Noturno' | 'Integral';
  since: string;
  active: boolean;
}

export type SupervisorPayload = Partial<Omit<Supervisor, 'id'>>;

