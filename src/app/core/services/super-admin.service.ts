import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { APP_CONFIG, AppConfig } from '../config/app.config';
import { BusinessDTO, CreateBusinessRequest } from './business';

export interface UpdateBusinessRequest {
  name: string;
  description?: string | null;
  phone: string;
  address?: string | null;
}

export interface AdminUserDTO {
  id: number;
  name: string;
  email: string;
  phone: string;
  businessId: number | null;
  businessName: string | null;
  active: boolean | null;
}

export interface CreateAdminRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
  businessId: number;
}

export interface UpdateAdminRequest {
  name: string;
  email: string;
  phone: string;
  password?: string | null;
  businessId: number;
}

@Injectable({ providedIn: 'root' })
export class SuperAdminService {
  private http = inject(HttpClient);
  private config = inject<AppConfig>(APP_CONFIG);

  private baseUrl = `${this.config.apiUrl}/super-admin`;

  listBusinesses() {
    return this.http.get<BusinessDTO[]>(`${this.baseUrl}/businesses`);
  }

  createBusiness(payload: CreateBusinessRequest) {
    return this.http.post<BusinessDTO>(`${this.baseUrl}/businesses`, payload);
  }

  updateBusiness(id: number, payload: UpdateBusinessRequest) {
    return this.http.put<BusinessDTO>(`${this.baseUrl}/businesses/${id}`, payload);
  }

  deactivateBusiness(id: number) {
    return this.http.delete<BusinessDTO>(`${this.baseUrl}/businesses/${id}`);
  }

  activateBusiness(id: number) {
    return this.http.put<BusinessDTO>(`${this.baseUrl}/businesses/${id}/activate`, {});
  }

  listAdmins() {
    return this.http.get<AdminUserDTO[]>(`${this.baseUrl}/admins`);
  }

  createAdmin(payload: CreateAdminRequest) {
    return this.http.post<AdminUserDTO>(`${this.baseUrl}/admins`, payload);
  }

  updateAdmin(id: number, payload: UpdateAdminRequest) {
    return this.http.put<AdminUserDTO>(`${this.baseUrl}/admins/${id}`, payload);
  }

  deactivateAdmin(id: number) {
    return this.http.delete<AdminUserDTO>(`${this.baseUrl}/admins/${id}`);
  }

  activateAdmin(id: number) {
    return this.http.put<AdminUserDTO>(`${this.baseUrl}/admins/${id}/activate`, {});
  }
}
