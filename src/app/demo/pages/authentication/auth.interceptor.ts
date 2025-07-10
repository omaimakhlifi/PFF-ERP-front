// src/app/interceptors/auth.interceptor.ts
import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
  HttpEvent
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError, Observable } from 'rxjs';
import { AuthService } from 'src/app/services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Ne pas intercepter les requêtes d'authentification elles-mêmes
  if (req.url.includes('/token/')) {
    return next(req);
  }

  const accessToken = authService.getAccessToken();
  const authReq = addTokenToRequest(req, accessToken);

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Gestion spécifique des erreurs 401 (non autorisé)
      if (error.status === 401) {
        return handleUnauthorizedError(authReq, next, authService, router);
      }
      return throwError(() => error);
    })
  );
};

function handleUnauthorizedError(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
  authService: AuthService,
  router: Router
): Observable<HttpEvent<unknown>> {
  return authService.refreshAccessToken().pipe(
    switchMap((newToken) => {
      if (!newToken) {
        throw new Error('Failed to refresh token');
      }
      const retriedReq = addTokenToRequest(req, newToken);
      return next(retriedReq);
    }),
    catchError((refreshError) => {
      // Déconnexion forcée en cas d'échec du rafraîchissement
      authService.logout().subscribe({
        complete: () => {
          router.navigate(['auth/signin'], {
            queryParams: { sessionExpired: true }
          });
        }
      });
      return throwError(() => refreshError);
    })
  );
}

function addTokenToRequest(req: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> {
  return token
    ? req.clone({
        setHeaders: { Authorization: `Bearer ${token}` }
      })
    : req;
}