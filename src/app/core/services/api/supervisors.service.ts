import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type { Supervisor, SupervisorPayload } from '../../models';

@Injectable({ providedIn: 'root' })
export class SupervisorsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/supervisors`;

  list(): Observable<Supervisor[]> {
    return this.http.get<Supervisor[]>(this.baseUrl);
  }

  create(payload: SupervisorPayload): Observable<Supervisor> {
    return this.http.post<Supervisor>(this.baseUrl, payload);
  }

  update(id: number, payload: SupervisorPayload): Observable<Supervisor> {
    return this.http.put<Supervisor>(`${this.baseUrl}/${id}`, payload);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}

