import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { APP_CONFIG, AppConfig } from '../config/app.config';

export interface DashboardSummary {
  totalAppointmentsToday: number;
  totalAppointmentsWeek: number;
  totalClients: number;
  totalServices: number;
  totalBarbers: number;
}

@Injectable({ providedIn: 'root' })
export class DashboardService {

  private http = inject(HttpClient);
  private config = inject<AppConfig>(APP_CONFIG);
  private baseUrl = `${this.config.apiUrl}/admin/dashboard`;

  getSummary(businessId: number) {
    return this.http.get<DashboardSummary>(
      `${this.baseUrl}/summary?businessId=${businessId}`
    );
  }
}
