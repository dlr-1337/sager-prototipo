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

export interface CleaningEvaluationPayload {
  roomId: number;
  organization: number;
  hygiene: number;
  beds: number;
  note: string;
}

