import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.token();

  const isProtectedPath =
    req.url.includes('/student/') ||
    req.url.includes('/admin/') ||
    req.url.includes('/auth/me');

  const authReq =
    token && isProtectedPath
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401 && isProtectedPath) {
        const redirectTarget = req.url.includes('/admin/') ? '/admin/login' : '/login';
        auth.logout(redirectTarget);
      }
      return throwError(() => error);
    })
  );
};

