'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { PokemonWithSpecies, Type, LocalizedPokemon } from '@/types/pokemon';
import { fetchPokemonsBatch, fetchAllTypes, localizePokemon, fetchAllPokemons, searchPokemonByName, fetchPokemonsByType } from '@/utils/pokeapi';
import { useLanguage } from '@/contexts/LanguageContext';
import { usePokemonCache } from '@/contexts/PokemonCacheContext';
import { getCache } from '@/utils/cache';
import PokemonCard from './PokemonCard';
import styles from './PokemonList.module.css';

interface PokemonListProps {
  searchQuery: string;
  selectedType: string;
}

const BATCH_SIZE = 60;

export default function PokemonList({ searchQuery, selectedType }: PokemonListProps) {
  const { language } = useLanguage();
  const { cachedPokemons, setCachedPokemons, cachedTotal, setCachedTotal, scrollPosition, setScrollPosition } = usePokemonCache();
  
  const [pokemons, setPokemons] = useState<PokemonWithSpecies[]>(cachedPokemons);
  const [types, setTypes] = useState<Type[]>([]);
  const [loading, setLoading] = useState(cachedPokemons.length === 0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(cachedTotal);
  const [loadingAllForSearch, setLoadingAllForSearch] = useState(false);
  const [allPokemonsLoaded, setAllPokemonsLoaded] = useState(false);
  const [searchResult, setSearchResult] = useState<PokemonWithSpecies | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [typeFilteredPokemons, setTypeFilteredPokemons] = useState<PokemonWithSpecies[]>([]);
  const [loadingTypeFilter, setLoadingTypeFilter] = useState(false);

  // Synchroniser le cache avec l'état local (au montage)
  useEffect(() => {
    if (cachedPokemons.length > 0 && pokemons.length === 0) {
      setPokemons(cachedPokemons);
      setTotal(cachedTotal);
      setHasMore(cachedPokemons.length < cachedTotal);
      setLoading(false);
    }
  }, [cachedPokemons.length, cachedTotal, pokemons.length]);

  // Synchroniser l'état local vers le cache (quand pokemons change)
  useEffect(() => {
    if (pokemons.length > 0 && pokemons.length !== cachedPokemons.length) {
      setCachedPokemons(pokemons);
    }
  }, [pokemons.length, cachedPokemons.length, setCachedPokemons]);

  useEffect(() => {
    if (total > 0 && total !== cachedTotal) {
      setCachedTotal(total);
    }
  }, [total, cachedTotal, setCachedTotal]);

  useEffect(() => {
    const loadInitialData = async () => {
      // Si on a déjà des Pokémon en cache, ne rien faire
      if (cachedPokemons.length > 0) {
        return;
      }
      
      try {
        setLoading(true);
        setError(null);
        
        const typesData = await fetchAllTypes();
        setTypes(typesData);
        
        const cached = getCache<PokemonWithSpecies[]>('pokemons_all');
        if (cached && cached.length > 0) {
          setPokemons(cached);
          const totalCount = getCache<number>('pokemons_count') || cached.length;
          setTotal(totalCount);
          setHasMore(cached.length < totalCount);
          setAllPokemonsLoaded(cached.length >= totalCount);
          setLoadingProgress(100);
          setLoading(false);
          return;
        }
        
        const result = await fetchPokemonsBatch(0, BATCH_SIZE, (loaded, total) => {
          setLoadingProgress(Math.round((loaded / total) * 100));
          setTotal(total);
        });
        
        setPokemons(result.pokemons);
        setHasMore(result.hasMore);
        setTotal(result.total);
        setLoadingProgress(Math.round((result.pokemons.length / result.total) * 100));
      } catch (err) {
        setError('Erreur lors du chargement des pokemons');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, [cachedPokemons.length]);

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    
    try {
      setLoadingMore(true);
      const result = await fetchPokemonsBatch(pokemons.length, BATCH_SIZE, (loaded, total) => {
        setLoadingProgress(Math.round((loaded / total) * 100));
      });
      
      setPokemons(prev => {
        // Créer un Set des IDs existants pour éviter les doublons
        const existingIds = new Set(prev.map(p => p.id));
        // Filtrer les nouveaux Pokémon pour ne garder que ceux qui n'existent pas déjà
        const uniqueNewPokemons = result.pokemons.filter(p => !existingIds.has(p.id));
        return [...prev, ...uniqueNewPokemons];
      });
      setHasMore(result.hasMore);
    } catch (err) {
      console.error('Error loading more pokemons:', err);
    } finally {
      setLoadingMore(false);
    }
  }, [pokemons.length, hasMore, loadingMore]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 500) {
        loadMore();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loadMore]);

  // Recherche directe par nom ou ID
  useEffect(() => {
    const performSearch = async () => {
      if (!searchQuery) {
        setSearchResult(null);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      
      // Essayer d'abord une recherche directe par nom
      const result = await searchPokemonByName(searchQuery);
      
      if (result) {
        setSearchResult(result);
        setIsSearching(false);
      } else {
        setSearchResult(null);
        setIsSearching(false);
      }
    };

    const timeoutId = setTimeout(performSearch, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  // Filtre par type - charger depuis l'API
  useEffect(() => {
    const loadPokemonsByType = async () => {
      if (!selectedType) {
        setTypeFilteredPokemons([]);
        return;
      }

      setLoadingTypeFilter(true);
      try {
        const pokemonsByType = await fetchPokemonsByType(selectedType);
        setTypeFilteredPokemons(pokemonsByType);
      } catch (err) {
        console.error('Error loading pokemons by type:', err);
        setTypeFilteredPokemons([]);
      } finally {
        setLoadingTypeFilter(false);
      }
    };

    const timeoutId = setTimeout(loadPokemonsByType, 300);
    return () => clearTimeout(timeoutId);
  }, [selectedType]);

  const localizedPokemons = useMemo(() => {
    return pokemons.map(pokemon => localizePokemon(pokemon, types, language));
  }, [pokemons, types, language]);

  const filteredPokemons = useMemo(() => {
    // Si on a un résultat de recherche directe, l'utiliser
    if (searchResult) {
      const localized = localizePokemon(searchResult, types, language);
      
      // Appliquer le filtre de type si nécessaire
      if (selectedType && !localized.originalTypes.includes(selectedType)) {
        return [];
      }
      
      return [localized];
    }

    // Si on a un filtre de type, utiliser les Pokémon chargés depuis l'API
    if (selectedType && typeFilteredPokemons.length > 0) {
      const localized = typeFilteredPokemons.map(p => localizePokemon(p, types, language));
      
      // Appliquer la recherche si nécessaire
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return localized.filter(pokemon =>
          pokemon.localizedName.toLowerCase().includes(query) ||
          pokemon.name.toLowerCase().includes(query)
        );
      }
      
      return localized;
    }

    // Sinon, utiliser le filtrage classique sur les Pokémon chargés
    let filtered = localizedPokemons;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(pokemon =>
        pokemon.localizedName.toLowerCase().includes(query) ||
        pokemon.name.toLowerCase().includes(query)
      );
    }

    if (selectedType) {
      filtered = filtered.filter(pokemon =>
        pokemon.originalTypes.includes(selectedType)
      );
    }

    return filtered;
  }, [localizedPokemons, searchQuery, selectedType, searchResult, types, language, typeFilteredPokemons]);

  // Restaurer la position de scroll au retour
  useEffect(() => {
    if (!loading && filteredPokemons.length > 0 && scrollPosition > 0) {
      // Attendre que le contenu soit rendu avant de restaurer le scroll
      setTimeout(() => {
        window.scrollTo(0, scrollPosition);
        setScrollPosition(0); // Réinitialiser
      }, 100);
    }
  }, [loading, filteredPokemons.length, scrollPosition, setScrollPosition]);

  if (loading) {
    return (
      <div className={styles.loaderContainer}>
        <div className={styles.loader}></div>
        <p>Chargement des pokemons... {loadingProgress}%</p>
        {pokemons.length > 0 && (
          <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
            {pokemons.length} / {total} pokemons chargés
          </p>
        )}
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <p>{error}</p>
      </div>
    );
  }

  if (isSearching) {
    return (
      <div className={styles.loaderContainer}>
        <div className={styles.loader}></div>
        <p>Recherche en cours...</p>
      </div>
    );
  }

  if (loadingTypeFilter) {
    return (
      <div className={styles.loaderContainer}>
        <div className={styles.loader}></div>
        <p>Chargement des pokemons de type {selectedType}...</p>
      </div>
    );
  }

  if (filteredPokemons.length === 0) {
    return (
      <div className={styles.errorContainer}>
        <p>Aucun pokemon trouvé</p>
      </div>
    );
  }

  return (
    <>
      <div className={styles.grid}>
        {filteredPokemons.map((pokemon) => (
          <PokemonCard key={pokemon.id} pokemon={pokemon} />
        ))}
      </div>
      {hasMore && !loadingMore && (
        <div className={styles.loadMoreContainer}>
          <button onClick={loadMore} className={styles.loadMoreButton}>
            Charger plus ({total - pokemons.length} restants)
          </button>
        </div>
      )}
      {loadingMore && (
        <div className={styles.loadingMore}>
          <div className={styles.loader}></div>
          <p>Chargement... {loadingProgress}%</p>
        </div>
      )}
    </>
  );
}