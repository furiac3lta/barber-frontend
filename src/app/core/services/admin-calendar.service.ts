import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APP_CONFIG, AppConfig } from '../config/app.config';

export interface AdminCalendarEvent {
  id: number;
  date: string;
  startTime: string;
  endTime: string;
  status: 'RESERVED' | 'CANCELED' | 'ATTENDED' | string;
  barberId: number;
  barberName: string;
  serviceName: string;
  clientName: string;
  clientPhone?: string;
  reason?: string | null;
}

@Injectable({ providedIn: 'root' })
export class AdminCalendarService {
  private readonly api: string;

  constructor(
    private http: HttpClient,
    @Inject(APP_CONFIG) config: AppConfig
  ) {
    this.api = `${config.apiUrl}/admin/calendar`;
  }

  getCalendar(
    businessId: number,
    from: string,
    to: string,
    barberId?: number
  ): Observable<AdminCalendarEvent[]> {
    let params = new HttpParams()
      .set('businessId', businessId.toString())
      .set('from', from)
      .set('to', to);

    if (barberId) params = params.set('barberId', barberId.toString());

    return this.http.get<AdminCalendarEvent[]>(this.api, { params });
  }
}
