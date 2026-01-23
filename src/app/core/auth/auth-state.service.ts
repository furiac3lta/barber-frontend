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

  get businessId(): number | null {
    return this.store.businessId;
  }

  get phone(): string | null {
    return this.store.phone;
  }

  get name(): string | null {
    return this.store.name;
  }

  get email(): string | null {
    return this.store.email;
  }

  logout() {
    this.store.clear();
    this.router.navigate(['/login']);
  }
}
