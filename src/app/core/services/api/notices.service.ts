import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type { Notice } from '../../models';

@Injectable({ providedIn: 'root' })
export class NoticesService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/notices`;

  list(): Observable<Notice[]> {
    return this.http.get<Notice[]>(this.baseUrl);
  }
}

