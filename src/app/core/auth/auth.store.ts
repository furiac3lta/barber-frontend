import { Injectable } from '@angular/core';

export type Role = 'ADMIN' | 'BARBER' | 'CLIENT';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private rawToken = localStorage.getItem('token');
  token: string | null =
    this.rawToken &&
    this.rawToken.trim() !== '' &&
    this.rawToken !== 'null' &&
    this.rawToken !== 'undefined'
      ? this.rawToken
      : null;
  role: Role | null = (localStorage.getItem('role') as Role) || null;
  phone: string | null = localStorage.getItem('phone');
  userId: number | null = localStorage.getItem('userId')
    ? Number(localStorage.getItem('userId'))
    : null;
  businessId: number | null = localStorage.getItem('businessId')
    ? Number(localStorage.getItem('businessId'))
    : null;

  constructor() {
    if (!this.token) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('phone');
      localStorage.removeItem('userId');
      localStorage.removeItem('businessId');
      this.role = null;
      this.phone = null;
      this.userId = null;
      this.businessId = null;
    }
  }

  setSession(
    token: string,
    role: Role,
    businessId: number | null,
    userId: number | null,
    phone?: string | null
  ) {
    this.token = token;
    this.role = role;
    this.businessId = businessId;
    this.userId = userId;
    if (phone !== undefined) this.phone = phone;

    localStorage.setItem('token', token);
    localStorage.setItem('role', role);
    if (phone !== undefined) {
      if (phone) localStorage.setItem('phone', phone);
      else localStorage.removeItem('phone');
    }
    if (userId != null) localStorage.setItem('userId', String(userId));
    else localStorage.removeItem('userId');
    if (businessId != null) localStorage.setItem('businessId', String(businessId));
    else localStorage.removeItem('businessId');
  }

  clear() {
    this.token = null;
    this.role = null;
    this.phone = null;
    this.userId = null;
    this.businessId = null;
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('phone');
    localStorage.removeItem('userId');
    localStorage.removeItem('businessId');
  }

  isLogged() {
    return !!this.token;
  }
}
