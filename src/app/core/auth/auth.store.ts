import { Injectable } from '@angular/core';

export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'BARBER' | 'CLIENT';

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
  name: string | null = localStorage.getItem('name');
  email: string | null = localStorage.getItem('email');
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
      localStorage.removeItem('name');
      localStorage.removeItem('email');
      localStorage.removeItem('phone');
      localStorage.removeItem('userId');
      localStorage.removeItem('businessId');
      this.role = null;
      this.name = null;
      this.email = null;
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
    name?: string | null,
    email?: string | null,
    phone?: string | null
  ) {
    this.token = token;
    this.role = role;
    this.businessId = businessId;
    this.userId = userId;
    if (name !== undefined) this.name = name;
    if (email !== undefined) this.email = email;
    if (phone !== undefined) this.phone = phone;

    localStorage.setItem('token', token);
    localStorage.setItem('role', role);
    if (name !== undefined) {
      if (name) localStorage.setItem('name', name);
      else localStorage.removeItem('name');
    }
    if (email !== undefined) {
      if (email) localStorage.setItem('email', email);
      else localStorage.removeItem('email');
    }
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
    this.name = null;
    this.email = null;
    this.phone = null;
    this.userId = null;
    this.businessId = null;
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('name');
    localStorage.removeItem('email');
    localStorage.removeItem('phone');
    localStorage.removeItem('userId');
    localStorage.removeItem('businessId');
  }

  isLogged() {
    return !!this.token;
  }
}
