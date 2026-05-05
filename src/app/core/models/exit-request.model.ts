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

export interface ExitRequestPayload {
  type: string;
  out: string;
  back: string;
  reason: string;
}

export interface RejectExitRequestPayload {
  reasonReject: string;
}

