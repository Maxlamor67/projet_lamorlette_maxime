import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { AuthState } from './auth/auth.state';

/**
 * Empêche un utilisateur déjà connecté de revenir sur la page de connexion.
 */
export const guestGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);

  return store.selectSnapshot(AuthState.isAuthenticated)
    ? router.createUrlTree(['/pollutions'])
    : true;
};
