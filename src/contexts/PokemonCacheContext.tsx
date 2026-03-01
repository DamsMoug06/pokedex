'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import { PokemonWithSpecies } from '@/types/pokemon';

interface PokemonCacheContextType {
  cachedPokemons: PokemonWithSpecies[];
  setCachedPokemons: (pokemons: PokemonWithSpecies[]) => void;
  cachedTotal: number;
  setCachedTotal: (total: number) => void;
  scrollPosition: number;
  setScrollPosition: (position: number) => void;
}

const PokemonCacheContext = createContext<PokemonCacheContextType | undefined>(undefined);

export function PokemonCacheProvider({ children }: { children: ReactNode }) {
  const [cachedPokemons, setCachedPokemons] = useState<PokemonWithSpecies[]>([]);
  const [cachedTotal, setCachedTotal] = useState(0);
  const [scrollPosition, setScrollPosition] = useState(0);

  return (
    <PokemonCacheContext.Provider
      value={{
        cachedPokemons,
        setCachedPokemons,
        cachedTotal,
        setCachedTotal,
        scrollPosition,
        setScrollPosition,
      }}
    >
      {children}
    </PokemonCacheContext.Provider>
  );
}

export function usePokemonCache() {
  const context = useContext(PokemonCacheContext);
  if (context === undefined) {
    throw new Error('usePokemonCache must be used within a PokemonCacheProvider');
  }
  return context;
}
