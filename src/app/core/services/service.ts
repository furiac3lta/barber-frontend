import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { APP_CONFIG, AppConfig } from '../config/app.config';

export interface ServiceItemDTO {
  id: number;
  name: string;
  durationMin: number;
  price: number;
  breakMin?: number | null;
  active: boolean;
  businessId: number;
}

export interface CreateServiceRequest {
  name: string;
  durationMin: number;
  price: number;
  breakMin?: number | null;
}

export interface UpdateServiceRequest {
  name: string;
  durationMin: number;
  price: number;
  breakMin?: number | null;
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

  create(businessId: number, payload: CreateServiceRequest) {
    return this.http.post<ServiceItemDTO>(
      this.baseUrl,
      { businessId, ...payload }
    );
  }

  update(serviceId: number, payload: UpdateServiceRequest) {
    return this.http.put<ServiceItemDTO>(
      `${this.baseUrl}/${serviceId}`,
      payload
    );
  }

  toggle(serviceId: number) {
    return this.http.put<ServiceItemDTO>(
      `${this.baseUrl}/${serviceId}/toggle`,
      {}
    );
  }

  deactivate(serviceId: number) {
    return this.toggle(serviceId);
  }
}
