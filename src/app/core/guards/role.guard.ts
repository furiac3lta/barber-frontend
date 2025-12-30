import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthStateService } from '../auth/auth-state.service';
import { Role } from '../auth/auth.store';

export const RoleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthStateService);
  const router = inject(Router);

  if (!auth.isLoggedIn) {
    router.navigate(['/login']);
    return false;
  }

  const allowed = (route.data?.['roles'] as Role[] | undefined) ?? [];
  if (allowed.length === 0) return true;

  if (!auth.role || !allowed.includes(auth.role)) {
    router.navigate(['/booking/services']);
    return false;
  }

  return true;
};
