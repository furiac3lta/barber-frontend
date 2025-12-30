import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthStore } from '../auth/auth.store';
import { APP_CONFIG, AppConfig } from '../config/app.config';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(AuthStore);
  const config = inject<AppConfig>(APP_CONFIG);
  const token = store.token;

  if (!token || token.trim() === '' || token === 'null' || token === 'undefined') return next(req);
  if (req.url.includes('/auth/login') || req.url.includes('/auth/register')) return next(req);
  if (!req.url.startsWith(config.apiUrl)) return next(req);
  if (token.split('.').length !== 3) return next(req);

  const authReq = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` }
  });

  return next(authReq);
};
