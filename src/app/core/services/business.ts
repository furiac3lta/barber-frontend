import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { APP_CONFIG, AppConfig } from '../config/app.config';

export interface BusinessDTO {
  id: number;
  name: string;
  description?: string | null;
  phone: string;
  address?: string | null;
  active?: boolean;
}

export interface CreateBusinessRequest {
  name: string;
  description?: string | null;
  phone: string;
  address?: string | null;
}

@Injectable({ providedIn: 'root' })
export class BusinessService {
  private http = inject(HttpClient);
  private config = inject<AppConfig>(APP_CONFIG);
  private baseUrl = `${this.config.apiUrl}/business`;

  list() {
    return this.http.get<BusinessDTO[]>(this.baseUrl);
  }

  create(payload: CreateBusinessRequest) {
    return this.http.post<BusinessDTO>(this.baseUrl, payload);
  }

  getById(id: number) {
    return this.http.get<BusinessDTO>(`${this.baseUrl}/${id}`);
  }
}
