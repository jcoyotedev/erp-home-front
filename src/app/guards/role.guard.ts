import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const permitidos: string[] = route.data?.['roles'] ?? [];

  if (!auth.estaLogueado) {
    auth.logout();
    return router.createUrlTree(['/login']);
  }
  if (!permitidos.includes(auth.rol)) {
    return router.createUrlTree([auth.rutaInicio]);
  }
  return true;
};