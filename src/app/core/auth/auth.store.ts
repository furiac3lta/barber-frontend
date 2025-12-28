import { Injectable } from '@angular/core';

export type Role = 'ADMIN' | 'BARBER' | 'CLIENT';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  token: string | null = localStorage.getItem('token');
  role: Role | null = (localStorage.getItem('role') as Role) || null;
  businessId: number | null = localStorage.getItem('businessId')
    ? Number(localStorage.getItem('businessId'))
    : null;

  setSession(token: string, role: Role, businessId: number | null) {
    this.token = token;
    this.role = role;
    this.businessId = businessId;

    localStorage.setItem('token', token);
    localStorage.setItem('role', role);
    if (businessId != null) localStorage.setItem('businessId', String(businessId));
    else localStorage.removeItem('businessId');
  }

  clear() {
    this.token = null;
    this.role = null;
    this.businessId = null;
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('businessId');
  }

  isLogged() {
    return !!this.token;
  }
}
