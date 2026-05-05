export type RollCallStatus = 'presente' | 'ausente' | null;

export interface RollCallEntry {
  residentId: number;
  name: string;
  room: string;
  block: string;
  status: RollCallStatus;
}

export interface SubmitRollCallPayload {
  statuses: Record<number, RollCallStatus>;
}

