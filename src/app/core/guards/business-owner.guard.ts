import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthStateService } from '../auth/auth-state.service';

const OWNER_PHONE = '+5493794000100';

export const BusinessOwnerGuard: CanActivateFn = () => {
  const auth = inject(AuthStateService);
  const router = inject(Router);

  if (!auth.isLoggedIn) {
    router.navigate(['/login']);
    return false;
  }

  if (auth.phone !== OWNER_PHONE) {
    router.navigate(['/admin']);
    return false;
  }

  return true;
};
