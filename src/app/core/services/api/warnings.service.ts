import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type { WarningNotice } from '../../models';

@Injectable({ providedIn: 'root' })
export class WarningsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/warnings`;

  list(): Observable<WarningNotice[]> {
    return this.http.get<WarningNotice[]>(this.baseUrl);
  }

  listMine(): Observable<WarningNotice[]> {
    return this.http.get<WarningNotice[]>(`${this.baseUrl}/mine`);
  }

  markRead(id: number): Observable<WarningNotice> {
    return this.http.patch<WarningNotice>(`${this.baseUrl}/${id}/read`, {});
  }
}

