import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { NotificacionService } from '../services/notificacion.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const notif = inject(NotificacionService);
  const token = localStorage.getItem('token');
  const esLogin = req.url.includes('/auth/login');

  const peticion = token && !esLogin
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(peticion).pipe(
    catchError((err: HttpErrorResponse) => {
      if (!esLogin) {
        if (err.status === 401) {
          localStorage.clear();
          router.navigate(['/login']);
        } else if (err.status === 403) {
          notif.error('No tienes permisos para realizar esta acción.');
        }
      }
      return throwError(() => err);
    })
  );
};
