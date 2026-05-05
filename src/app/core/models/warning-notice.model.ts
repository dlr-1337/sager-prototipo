export interface WarningNotice {
  id: number;
  residentId: number;
  residentName: string;
  date: string;
  level: string;
  reason: string;
  description: string;
  read: boolean;
  supervisor: string;
}
