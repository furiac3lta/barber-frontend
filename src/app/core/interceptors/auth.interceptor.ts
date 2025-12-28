import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthStore } from '../auth/auth.store';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(AuthStore);

  if (!store.token) return next(req);

  const authReq = req.clone({
    setHeaders: { Authorization: `Bearer ${store.token}` }
  });

  return next(authReq);
};
