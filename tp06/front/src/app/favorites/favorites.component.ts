import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Store } from '@ngxs/store';
import { Pollution } from '../pollution';
import { PollutionLevelPipe } from '../pipe/PollutionLevelPipe';
import { HighlightPollutionDirective } from '../Directive/HighlightPollutionDirective';
import { FavoritesState } from '../core/states/favorites/favorites.state';
import { ClearFavorites, RemoveFavorite } from '../core/states/favorites/favorites.actions';
import { ToastService } from '../core/services/toast.service';

@Component({
  selector: 'app-favorites',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterLink, PollutionLevelPipe, HighlightPollutionDirective],
  template: `
    <section class="card filter-card">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Suivi personnalisé</p>
          <h2>Mes Favoris</h2>
        </div>
        <span class="result-count">{{ count() }} favori(s)</span>
      </div>
      <button class="btn danger" *ngIf="count() > 0" (click)="viderTout()">Vider tous mes favoris</button>
    </section>

    <p class="empty" *ngIf="count() === 0">Aucun favori enregistré</p>

    <div class="grid">
      <article class="card item" *ngFor="let p of favoris()">
        <div class="item-topline">
          <span class="badge">{{ p.polluant }}</span>
          <span class="date">{{ p.date | date:'dd/MM/yyyy' }}</span>
        </div>
        <img class="item-image" *ngIf="p.image" [src]="p.image" [alt]="'Photo : ' + p.ville">
        <h3>{{ p.ville }}</h3>
        <p class="value">{{ p.valeur }} <span>µg/m³</span></p>
        <p class="pollution-level" [appHighlightPollution]="p.valeur | pollutionLevel">Niveau : {{ p.valeur | pollutionLevel }}</p>
        <p class="desc">{{ p.description || 'Aucune description renseignée.' }}</p>
        <div class="actions">
          <a class="btn ghost" [routerLink]="['/pollutions', p.id]">Consulter</a>
          <button class="btn fav-btn active" (click)="retirer(p)" aria-pressed="true"
                  [attr.aria-label]="'Retirer ' + p.ville + ' des favoris'">★ Retirer</button>
        </div>
      </article>
    </div>
  `
})
export class FavoritesComponent {
  private store = inject(Store);
  private toast = inject(ToastService);

  favoris = this.store.selectSignal(FavoritesState.items);
  count = this.store.selectSignal(FavoritesState.countFavorites);

  retirer(p: Pollution): void {
    this.store.dispatch(new RemoveFavorite(p.id!));
    this.toast.show(`${p.ville} retirée des favoris`);
  }

  viderTout(): void {
    if (!confirm('Vider tous mes favoris ?')) return;
    this.store.dispatch(new ClearFavorites());
    this.toast.show('Tous les favoris ont été supprimés');
  }
}
