/** Connexion de l'utilisateur (authentification simulée). */
export class Login {
  static readonly type = '[Auth] Login';
  constructor(public payload: { email: string; nom: string }) {}
}

/** Déconnexion : réinitialise l'état de session. */
export class Logout {
  static readonly type = '[Auth] Logout';
}
