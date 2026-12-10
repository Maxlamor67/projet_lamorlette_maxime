import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { AuthState } from './auth/auth.state';

/**
 * Protège les pages réservées aux utilisateurs connectés.
 * Lit isAuthenticated dans le store NGXS ; sinon redirige vers /login.
 */
export const authGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);

  return store.selectSnapshot(AuthState.isAuthenticated)
    ? true
    : router.createUrlTree(['/login']);
};
