import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type { Room, RoomPayload } from '../../models';

@Injectable({ providedIn: 'root' })
export class RoomsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/rooms`;

  list(): Observable<Room[]> {
    return this.http.get<Room[]>(this.baseUrl);
  }

  create(payload: RoomPayload): Observable<Room> {
    return this.http.post<Room>(this.baseUrl, payload);
  }

  update(id: number, payload: RoomPayload): Observable<Room> {
    return this.http.put<Room>(`${this.baseUrl}/${id}`, payload);
  }
}

