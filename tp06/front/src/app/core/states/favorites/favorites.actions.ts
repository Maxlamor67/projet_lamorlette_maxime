import { Pollution } from '../../../pollution';

/** Ajoute une pollution aux favoris (sans doublon d'ID). */
export class AddFavorite {
  static readonly type = '[Favorites] Add';
  constructor(public pollution: Pollution) {}
}

/** Retire la pollution correspondant à l'ID. */
export class RemoveFavorite {
  static readonly type = '[Favorites] Remove';
  constructor(public pollutionId: number | string) {}
}

/** Vide intégralement la liste des favoris. */
export class ClearFavorites {
  static readonly type = '[Favorites] Clear';
}

/** Ajoute la pollution si absente, la retire si présente. */
export class ToggleFavorite {
  static readonly type = '[Favorites] Toggle';
  constructor(public pollution: Pollution) {}
}
