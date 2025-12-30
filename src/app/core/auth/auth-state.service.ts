import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthStore, Role } from './auth.store';

@Injectable({ providedIn: 'root' })
export class AuthStateService {
  private store = inject(AuthStore);
  private router = inject(Router);

  get isLoggedIn(): boolean {
    return this.store.isLogged();
  }

  get userId(): number | null {
    return this.store.userId;
  }

  get role(): Role | null {
    return this.store.role;
  }

  logout() {
    this.store.clear();
    this.router.navigate(['/login']);
  }
}
