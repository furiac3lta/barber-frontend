import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { APP_CONFIG, AppConfig } from '../config/app.config';

export interface ServiceItemDTO {
  id: number;
  name: string;
  durationMin: number;
  active: boolean;
  businessId: number;
}

export interface CreateServiceRequest {
  businessId: number;
  name: string;
  durationMin: number;
}

@Injectable({ providedIn: 'root' })
export class ServicesService {

  private http = inject(HttpClient);
  private config = inject<AppConfig>(APP_CONFIG);

  private baseUrl = `${this.config.apiUrl}/services`;

  getByBusiness(businessId: number) {
    return this.http.get<ServiceItemDTO[]>(
      `${this.baseUrl}?businessId=${businessId}`
    );
  }

  create(payload: CreateServiceRequest) {
    return this.http.post<ServiceItemDTO>(this.baseUrl, payload);
  }

  deactivate(serviceId: number) {
    return this.http.delete<void>(`${this.baseUrl}/${serviceId}`);
  }
}
