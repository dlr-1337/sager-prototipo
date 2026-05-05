import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type { Resident, ResidentPayload } from '../../models';

@Injectable({ providedIn: 'root' })
export class ResidentsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/residents`;

  list(): Observable<Resident[]> {
    return this.http.get<Resident[]>(this.baseUrl);
  }

  me(): Observable<Resident> {
    return this.http.get<Resident>(`${this.baseUrl}/me`);
  }

  create(payload: ResidentPayload): Observable<Resident> {
    return this.http.post<Resident>(this.baseUrl, payload);
  }

  update(id: number, payload: ResidentPayload): Observable<Resident> {
    return this.http.put<Resident>(`${this.baseUrl}/${id}`, payload);
  }
}

