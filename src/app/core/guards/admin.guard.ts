import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthStore } from '../auth/auth.store';

export const AdminGuard: CanActivateFn = () => {
  const store = inject(AuthStore);
  const router = inject(Router);

  if (!store.isLogged()) {
    router.navigate(['/admin/login']);
    return false;
  }

  if (store.role !== 'ADMIN' && store.role !== 'BARBER' && store.role !== 'SUPER_ADMIN') {
    router.navigate(['/booking/services']);
    return false;
  }

  return true;
};
