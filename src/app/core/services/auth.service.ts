import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { APP_CONFIG, AppConfig } from '../config/app.config';
import { tap } from 'rxjs';
import { AuthStore, Role } from '../auth/auth.store';

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userId: number;
  businessId: number;
  role: string;
}

export interface MeResponse {
  id: number;
  name: string;
  phone: string;
  role: string;
  businessId: number;
}

@Injectable({ providedIn: 'root' })
export class AuthService {

  private http = inject(HttpClient);
  private config = inject<AppConfig>(APP_CONFIG);
  private store = inject(AuthStore);

  private baseUrl = `${this.config.apiUrl}/auth`;

  login(payload: LoginRequest) {
    return this.http.post<LoginResponse>(
      `${this.baseUrl}/login`,
      payload
    ).pipe(
      tap(res => {
        const decoded = this.decodeToken(res.token);
        const role = decoded?.role ?? (res.role as Role);
        const userId = decoded?.userId ?? res.userId;
        this.store.setSession(res.token, role, res.businessId, userId, payload.phone);
      })
    );
  }

  register(payload: LoginRequest) {
    return this.http.post<LoginResponse>(
      `${this.baseUrl}/register`,
      payload
    ).pipe(
      tap(res => {
        const decoded = this.decodeToken(res.token);
        const role = decoded?.role ?? (res.role as Role);
        const userId = decoded?.userId ?? res.userId;
        this.store.setSession(res.token, role, res.businessId, userId, payload.phone);
      })
    );
  }

  me() {
    return this.http.get<MeResponse>(`${this.baseUrl}/me`);
  }

  logout() {
    this.store.clear();
  }

  isLoggedIn(): boolean {
    return this.store.isLogged();
  }

  isAdmin(): boolean {
    return this.store.role === 'ADMIN';
  }

  getToken(): string | null {
    return this.store.token;
  }

  private decodeToken(token: string): { userId?: number; role?: Role } | null {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    try {
      const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const decoded = atob(payload);
      return JSON.parse(decoded) as { userId?: number; role?: Role };
    } catch {
      return null;
    }
  }
}
