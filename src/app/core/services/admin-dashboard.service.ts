import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APP_CONFIG, AppConfig } from '../config/app.config';

export interface AdminDashboardResponse {
  businessId: number;
  date: string;

  today: {
    total: number;
    reserved: number;
    canceled: number;
    attended: number;
  };

  week: {
    total: number;
    reserved: number;
    canceled: number;
    attended: number;
  };

  counts: {
    activeServices: number;
    activeBarbers: number;
    clientsTotal: number;
  };

  lastAppointments: Array<{
    id: number;
    time: string;
    status: string;
    barberName: string;
    serviceName: string;
    clientName: string;
    clientPhone: string;
  }>;
}

@Injectable({ providedIn: 'root' })
export class AdminDashboardService {
  private readonly api: string;

  constructor(
    private http: HttpClient,
    @Inject(APP_CONFIG) config: AppConfig
  ) {
    this.api = `${config.apiUrl}/admin`;
  }

  getDashboard(businessId: number, date?: string): Observable<AdminDashboardResponse> {
    let params = new HttpParams().set('businessId', businessId.toString());
    if (date) params = params.set('date', date);
    return this.http.get<AdminDashboardResponse>(`${this.api}/dashboard`, { params });
  }
}
