import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { APP_CONFIG, AppConfig } from '../config/app.config';
import { Observable, tap } from 'rxjs';
import { AuthStore, Role } from './auth.store';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userId: number;
  businessId: number | null;
  role: Role;
  name: string;
  email: string;
  phone: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api: string;

  constructor(
    private http: HttpClient,
    private store: AuthStore,
    @Inject(APP_CONFIG) config: AppConfig
  ) {
    this.api = `${config.apiUrl}/auth`;
  }

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.api}/login`, payload).pipe(
      tap((res) => {
        const decoded = this.decodeToken(res.token);
        const role = decoded?.role ?? res.role;
        const userId = decoded?.userId ?? res.userId;
        this.store.setSession(res.token, role, res.businessId, userId, res.name, res.email, res.phone);
      })
    );
  }

  logout() {
    this.store.clear();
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
