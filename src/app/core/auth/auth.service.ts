import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { APP_CONFIG, AppConfig } from '../config/app.config';
import { Observable, tap } from 'rxjs';
import { AuthStore, Role } from './auth.store';

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userId: number;
  businessId: number | null;
  role: Role;
  name: string;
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
      tap((res) => this.store.setSession(res.token, res.role, res.businessId))
    );
  }

  logout() {
    this.store.clear();
  }
}
