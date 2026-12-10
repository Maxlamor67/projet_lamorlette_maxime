import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Store } from '@ngxs/store';
import { Pollution } from '../pollution';
import { PollutionService } from '../pollution.service';
import { PollutionLevelPipe } from '../pipe/PollutionLevelPipe';
import { HighlightPollutionDirective } from '../Directive/HighlightPollutionDirective';
import { FavoritesState } from '../core/states/favorites/favorites.state';
import { ToggleFavorite } from '../core/states/favorites/favorites.actions';
import { ToastService } from '../core/services/toast.service';
import { fileToDataUrl } from '../core/utils/image.util';

@Component({
  selector: 'app-pollution-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, RouterLink, PollutionLevelPipe, HighlightPollutionDirective],
  template: `
    <a class="back" routerLink="/pollutions">Retour à la liste</a>
    <section class="card" *ngIf="pollution">
      <p class="eyebrow">Détail de la mesure</p>
      <h2>{{ pollution.ville }}
        <button class="btn fav-btn" [class.active]="estFavori()" (click)="toggleFavori()"
                [attr.aria-pressed]="estFavori()">{{ estFavori() ? '★ Retirer des favoris' : '☆ Ajouter aux favoris' }}</button>
      </h2>
      <p class="pollution-level" [appHighlightPollution]="pollution.valeur | pollutionLevel">Niveau : {{ pollution.valeur | pollutionLevel }}</p>
      <img class="detail-image" *ngIf="pollution.image" [src]="pollution.image" [alt]="'Photo : ' + pollution.ville">
      <div class="status error" *ngIf="erreur">{{ erreur }}</div>
      <div class="form-grid">
        <div class="field"><label for="detail-ville">Ville</label><input id="detail-ville" [(ngModel)]="pollution.ville"></div>
        <div class="field"><label for="detail-polluant">Polluant</label>
          <select id="detail-polluant" [(ngModel)]="pollution.polluant">
            <option>PM2.5</option>
            <option>PM10</option>
            <option>NO2</option>
            <option>O3</option>
            <option>CO2</option>
          </select>
        </div>
        <div class="field"><label for="detail-valeur">Valeur</label><input id="detail-valeur" type="number" min="0" step="0.1" [(ngModel)]="pollution.valeur"></div>
        <div class="field"><label for="detail-date">Date</label><input id="detail-date" type="date" [(ngModel)]="pollution.date"></div>
        <div class="field wide"><label for="detail-description">Description</label><textarea id="detail-description" [(ngModel)]="pollution.description"></textarea></div>
        <div class="field wide">
          <label for="detail-image">Image</label>
          <input id="detail-image" type="file" accept="image/*" (change)="choisirImage($event)">
          <div class="image-preview" *ngIf="pollution.image">
            <button type="button" class="btn danger" (click)="retirerImage()">Retirer l’image</button>
          </div>
        </div>
      </div>
      <button class="btn" (click)="modifier()">Enregistrer</button>
      <span class="ok">{{ message }}</span>
    </section>
  `
})
export class PollutionDetailComponent implements OnInit {
  private store = inject(Store);
  private toast = inject(ToastService);
  private favoriteIds = this.store.selectSignal(FavoritesState.favoriteIds);

  pollution?: Pollution;
  message = '';
  erreur = '';

  constructor(private route: ActivatedRoute, private service: PollutionService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.service.getById(Number(id)).subscribe({
      next: p => {
        this.pollution = p;
        this.cdr.detectChanges();
      },
      error: () => {
        this.erreur = 'Impossible de charger cette mesure.';
        this.cdr.detectChanges();
      }
    });
  }

  async choisirImage(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file || !this.pollution) return;
    try {
      this.pollution.image = await fileToDataUrl(file);
      this.erreur = '';
    } catch (e) {
      this.erreur = e instanceof Error ? e.message : 'Image invalide.';
    }
    this.cdr.detectChanges();
  }

  retirerImage() {
    if (this.pollution) this.pollution.image = null;
  }

  estFavori(): boolean {
    const id = this.pollution?.id;
    return id != null && this.favoriteIds().some(f => String(f) === String(id));
  }

  toggleFavori() {
    if (!this.pollution) return;
    const ajout = !this.estFavori();
    this.store.dispatch(new ToggleFavorite(this.pollution));
    this.toast.show(ajout ? `${this.pollution.ville} ajoutée aux favoris` : `${this.pollution.ville} retirée des favoris`);
  }

  modifier() {
    this.service.update(this.pollution!).subscribe({
      next: () => {
        this.message = 'Mesure enregistrée.';
        this.erreur = '';
        this.cdr.detectChanges();
      },
      error: () => {
        this.erreur = 'Impossible d’enregistrer la mesure.';
        this.cdr.detectChanges();
      }
    });
  }
}
