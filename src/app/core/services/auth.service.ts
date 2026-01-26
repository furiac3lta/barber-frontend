import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { APP_CONFIG, AppConfig } from '../config/app.config';
import { tap } from 'rxjs';
import { AuthStore, Role } from '../auth/auth.store';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  name: string;
  phone: string;
}

export interface LoginResponse {
  token: string;
  userId: number;
  businessId: number | null;
  role: string;
  name?: string;
  email?: string;
  phone?: string;
}

export interface MeResponse {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  businessId: number | null;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordRequest {
  targetUserId?: number | null;
  targetEmail?: string | null;
  targetPhone?: string | null;
  newPassword: string;
  confirmPassword: string;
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
        const name = res.name ?? null;
        const email = res.email ?? payload.email ?? null;
        const phone = res.phone ?? null;
        this.store.setSession(res.token, role, res.businessId, userId, name, email, phone);
      })
    );
  }

  register(payload: RegisterRequest) {
    return this.http.post<LoginResponse>(
      `${this.baseUrl}/register`,
      payload
    ).pipe(
      tap(res => {
        const decoded = this.decodeToken(res.token);
        const role = decoded?.role ?? (res.role as Role);
        const userId = decoded?.userId ?? res.userId;
        const name = res.name ?? payload.name ?? null;
        const email = res.email ?? payload.email ?? null;
        const phone = res.phone ?? payload.phone ?? null;
        this.store.setSession(res.token, role, res.businessId, userId, name, email, phone);
      })
    );
  }

  me() {
    return this.http.get<MeResponse>(`${this.baseUrl}/me`);
  }

  changePassword(payload: ChangePasswordRequest) {
    return this.http.post<{ message: string }>(
      `${this.config.apiUrl}/users/password/change`,
      payload
    );
  }

  resetPassword(payload: ResetPasswordRequest) {
    return this.http.post<{ message: string }>(
      `${this.config.apiUrl}/users/password/reset`,
      payload
    );
  }

  logout() {
    this.store.clear();
  }

  isLoggedIn(): boolean {
    return this.store.isLogged();
  }

  isAdmin(): boolean {
    return this.store.role === 'ADMIN' || this.store.role === 'SUPER_ADMIN';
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
