import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { Store } from '@ngxs/store';
import { AuthState } from './auth/auth.state';
import { Logout } from './auth/auth.actions';
import { FavoritesState } from './core/states/favorites/favorites.state';
import { ToastService } from './core/services/toast.service';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterLink, RouterOutlet],
  template: `
    <header class="header">
      <div class="header-inner">
        <nav class="nav">
          <ng-container *ngIf="isAuthenticated(); else disconnectedNav">
            <a routerLink="/pollutions">Pollutions</a>
            <a routerLink="/favoris">Favoris <span class="nav-badge" aria-label="nombre de favoris">{{ nbFavoris() }}</span></a>
            <a routerLink="/users">Utilisateurs</a>
            <span class="nav-user">Connecté : {{ username() }}</span>
          </ng-container>
          <ng-template #disconnectedNav><a routerLink="/login">Connexion</a></ng-template>
          <button class="nav-button" *ngIf="isAuthenticated()" (click)="deconnecter()">Déconnexion</button>
        </nav>
        <p class="eyebrow">Observatoire des données</p>
        <h1>Suivi de la qualité de l’air</h1>
        <p>Consultez et gérez les mesures de pollution.</p>
      </div>
    </header>
    <main class="container">
      <router-outlet></router-outlet>
    </main>
    <div class="toast" *ngIf="toast.message() as msg" role="status" aria-live="polite">{{ msg }}</div>
  `
})
export class App {
  private store = inject(Store);
  private router = inject(Router);
  toast = inject(ToastService);

  isAuthenticated = this.store.selectSignal(AuthState.isAuthenticated);
  username = this.store.selectSignal(AuthState.username);
  nbFavoris = this.store.selectSignal(FavoritesState.countFavorites);

  deconnecter(): void {
    this.store.dispatch(new Logout());
    this.router.navigate(['/login']);
  }
}
