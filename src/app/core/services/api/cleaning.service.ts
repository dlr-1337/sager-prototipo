import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type { CleaningEvaluationPayload, CleaningHistory } from '../../models';

@Injectable({ providedIn: 'root' })
export class CleaningService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/cleaning`;

  history(): Observable<CleaningHistory[]> {
    return this.http.get<CleaningHistory[]>(`${this.baseUrl}/history`);
  }

  createEvaluation(payload: CleaningEvaluationPayload): Observable<CleaningHistory> {
    return this.http.post<CleaningHistory>(`${this.baseUrl}/evaluations`, payload);
  }
}

