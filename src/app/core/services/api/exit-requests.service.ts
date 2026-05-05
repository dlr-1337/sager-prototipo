import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type { ExitRequest, ExitRequestPayload, ExitTypeRule, RejectExitRequestPayload } from '../../models';

@Injectable({ providedIn: 'root' })
export class ExitRequestsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/exit-requests`;

  list(): Observable<ExitRequest[]> {
    return this.http.get<ExitRequest[]>(this.baseUrl);
  }

  listMine(): Observable<ExitRequest[]> {
    return this.http.get<ExitRequest[]>(`${this.baseUrl}/mine`);
  }

  create(payload: ExitRequestPayload): Observable<ExitRequest> {
    return this.http.post<ExitRequest>(this.baseUrl, payload);
  }

  approve(id: number): Observable<ExitRequest> {
    return this.http.patch<ExitRequest>(`${this.baseUrl}/${id}/approve`, {});
  }

  reject(id: number, payload: RejectExitRequestPayload): Observable<ExitRequest> {
    return this.http.patch<ExitRequest>(`${this.baseUrl}/${id}/reject`, payload);
  }

  listTypeRules(): Observable<ExitTypeRule[]> {
    return this.http.get<ExitTypeRule[]>(`${environment.apiBaseUrl}/exit-type-rules`);
  }
}

