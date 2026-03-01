export interface Pokemon {
  id: number;
  name: string;
  types: {
    type: {
      name: string;
      url: string;
    };
  }[];
  weight: number;
  height: number;
  moves: {
    move: {
      name: string;
      url: string;
    };
  }[];
  sprites: {
    front_default: string;
  };
  species: {
    url: string;
  };
}

export interface PokemonSpecies {
  id: number;
  name: string;
  names: {
    language: {
      name: string;
    };
    name: string;
  }[];
}

export interface PokemonListItem {
  name: string;
  url: string;
}

export interface PokemonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: PokemonListItem[];
}

export interface Type {
  id: number;
  name: string;
  names: {
    language: {
      name: string;
    };
    name: string;
  }[];
}

export interface TypeListResponse {
  count: number;
  results: {
    name: string;
    url: string;
  }[];
}

export type Language = string;

export interface LocalizedPokemon {
  id: number;
  name: string;
  localizedName: string;
  types: string[];
  originalTypes: string[];
  weight: number;
  height: number;
  moves: string[];
  image: string;
  crimes?: import('./crimes').PokemonCrime[];
}

export interface PokemonWithSpecies extends Pokemon {
  speciesData?: PokemonSpecies;
}