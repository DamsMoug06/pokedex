export type CrimeLevel = 'pokeball' | 'superball' | 'hyperball' | 'masterball';

export interface PokemonCrime {
  description: string;
  level: CrimeLevel;
}

export interface PokemonCrimes {
  [pokemonId: number]: PokemonCrime[];
}

