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

export type RoomPayload = Partial<Omit<Room, 'id'>>;

