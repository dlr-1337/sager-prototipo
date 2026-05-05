import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type { RollCallEntry, SubmitRollCallPayload } from '../../models';

@Injectable({ providedIn: 'root' })
export class RollCallService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/roll-call`;

  today(): Observable<RollCallEntry[]> {
    return this.http.get<RollCallEntry[]>(`${this.baseUrl}/today`);
  }

  submitToday(payload: SubmitRollCallPayload): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/today`, payload);
  }
}

