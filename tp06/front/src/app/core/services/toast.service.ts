import { Injectable, signal } from '@angular/core';

/** Notification discrète (snackbar) affichée par le composant racine. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly message = signal<string | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  show(message: string, duration = 2500): void {
    clearTimeout(this.timer);
    this.message.set(message);
    this.timer = setTimeout(() => this.message.set(null), duration);
  }
}
