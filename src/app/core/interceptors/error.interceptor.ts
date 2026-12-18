import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError } from 'rxjs/operators';
import { Observable } from 'rxjs';

interface ApiError {
  message: string;
  details?: unknown;
}

export const ErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  return next(req).pipe(
    catchError((err: any): Observable<never> => {
      if (err?.error && typeof err.error === 'object' && 'error' in err.error) {
        const apiErr = err.error.error as ApiError;
        if (err.status === 401 && !req.url.includes('/auth/')) {
          router.navigate(['/login'], { queryParams: { redirect: router.url } });
        }
      }
      throw err;
    })
  );
};
