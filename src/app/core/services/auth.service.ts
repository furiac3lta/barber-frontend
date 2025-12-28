import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { APP_CONFIG, AppConfig } from '../config/app.config';
import { tap } from 'rxjs';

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

@Injectable({ providedIn: 'root' })
export class AuthService {

  private http = inject(HttpClient);
  private config = inject<AppConfig>(APP_CONFIG);

  private baseUrl = `${this.config.apiUrl}/auth`;

  login(payload: LoginRequest) {
    return this.http.post<LoginResponse>(
      `${this.baseUrl}/login`,
      payload
    ).pipe(
      tap(res => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('role', res.role);
        localStorage.setItem('businessId', res.businessId.toString());
      })
    );
  }

  logout() {
    localStorage.clear();
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  isAdmin(): boolean {
    return localStorage.getItem('role') === 'ADMIN';
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }
}
