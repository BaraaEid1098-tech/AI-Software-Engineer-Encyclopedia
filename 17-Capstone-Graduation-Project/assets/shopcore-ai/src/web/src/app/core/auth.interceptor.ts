import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { SessionStore } from './session';

/** Adds the token to our own API calls. On 401 it refreshes once and repeats the same request once. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith('/api/')) return next(request);
  const store = inject(SessionStore);
  const router = inject(Router);
  const signed = () => request.clone({ setHeaders: { Authorization: `Bearer ${store.token}` } });

  return next(store.token ? signed() : request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401) return throwError(() => error);
      return from(store.refresh()).pipe(switchMap((ok) => {
        if (ok) return next(signed());
        void router.navigateByUrl('/login');
        return throwError(() => error);
      }));
    }),
  );
};
