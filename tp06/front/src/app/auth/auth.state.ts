import { Injectable } from '@angular/core';
import { Action, Selector, State, StateContext } from '@ngxs/store';
import { Login, Logout } from './auth.actions';

export interface UserProfile {
  id: number;
  email: string;
  nom: string;
  role: string;
}

export interface AuthStateModel {
  user: UserProfile | null;
  isAuthenticated: boolean;
}

const DEFAULT_STATE: AuthStateModel = {
  user: null,
  isAuthenticated: false,
};

@State<AuthStateModel>({
  name: 'auth',
  defaults: DEFAULT_STATE,
})
@Injectable()
export class AuthState {
  @Selector()
  static user(state: AuthStateModel): UserProfile | null {
    return state.user;
  }

  @Selector()
  static isAuthenticated(state: AuthStateModel): boolean {
    return state.isAuthenticated;
  }

  @Selector()
  static username(state: AuthStateModel): string {
    return state.user?.nom ?? '';
  }

  @Action(Login)
  login(ctx: StateContext<AuthStateModel>, { payload }: Login): void {
    ctx.patchState({
      // L'API ne fournit pas d'email ni de rôle : id et rôle sont fixés ici.
      user: { id: 1, email: payload.email, nom: payload.nom, role: 'user' },
      isAuthenticated: true,
    });
  }

  @Action(Logout)
  logout(ctx: StateContext<AuthStateModel>): void {
    // Supprime aussi le jeton de l'API, comme l'ancien AuthService.logout().
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    ctx.setState(DEFAULT_STATE);
  }
}
