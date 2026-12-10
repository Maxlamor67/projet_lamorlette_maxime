import { Injectable } from '@angular/core';
import { Action, Selector, State, StateContext } from '@ngxs/store';
import { Pollution } from '../../../pollution';
import { AddFavorite, ClearFavorites, RemoveFavorite, ToggleFavorite } from './favorites.actions';

export interface FavoritesStateModel {
  items: Pollution[];
}

/** Compare deux ID (number ou string) sans tenir compte du type. */
const sameId = (a: number | string | undefined, b: number | string | undefined): boolean =>
  a != null && b != null && String(a) === String(b);

@State<FavoritesStateModel>({
  name: 'favorites',
  defaults: { items: [] },
})
@Injectable()
export class FavoritesState {
  @Selector()
  static items(state: FavoritesStateModel): Pollution[] {
    return state.items;
  }

  @Selector()
  static countFavorites(state: FavoritesStateModel): number {
    return state.items.length;
  }

  @Selector()
  static favoriteIds(state: FavoritesStateModel): (number | string | undefined)[] {
    return state.items.map(p => p.id);
  }

  @Action(AddFavorite)
  add(ctx: StateContext<FavoritesStateModel>, { pollution }: AddFavorite): void {
    const items = ctx.getState().items;
    if (pollution.id == null || items.some(p => sameId(p.id, pollution.id))) return;
    // Copie défensive : l'objet du state est figé (freeze) par NGXS en mode dev,
    // et ne doit pas être le même que celui lié aux formulaires (ngModel).
    ctx.patchState({ items: [...items, { ...pollution }] });
  }

  @Action(RemoveFavorite)
  remove(ctx: StateContext<FavoritesStateModel>, { pollutionId }: RemoveFavorite): void {
    ctx.patchState({ items: ctx.getState().items.filter(p => !sameId(p.id, pollutionId)) });
  }

  @Action(ClearFavorites)
  clear(ctx: StateContext<FavoritesStateModel>): void {
    ctx.patchState({ items: [] });
  }

  @Action(ToggleFavorite)
  toggle(ctx: StateContext<FavoritesStateModel>, { pollution }: ToggleFavorite): void {
    const items = ctx.getState().items;
    if (pollution.id == null) return;
    const present = items.some(p => sameId(p.id, pollution.id));
    ctx.patchState({
      items: present
        ? items.filter(p => !sameId(p.id, pollution.id))
        : [...items, { ...pollution }],
    });
  }
}
