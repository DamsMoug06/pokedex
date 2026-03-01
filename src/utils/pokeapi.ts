import { Pokemon, PokemonListResponse, PokemonListItem, Type, TypeListResponse, LocalizedPokemon, PokemonSpecies, PokemonWithSpecies } from '@/types/pokemon';
import { getCache, setCache } from './cache';
import { generateCrimesForPokemon } from './crimes';

const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2';
const BATCH_SIZE = 60;
const CACHE_KEY_POKEMONS = 'pokemons_all';
const CACHE_KEY_POKEMONS_COUNT = 'pokemons_count';

export async function fetchPokemonSpeciesById(id: number): Promise<PokemonSpecies> {
  const response = await fetch(`${POKEAPI_BASE_URL}/pokemon-species/${id}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch pokemon species ${id}`);
  }
  return response.json();
}

async function fetchPokemonBatch(items: PokemonListItem[], startIndex: number, batchSize: number): Promise<PokemonWithSpecies[]> {
  const batch = items.slice(startIndex, startIndex + batchSize);
  const promises = batch.map(async (item) => {
    try {
      const pokemonId = item.url.split('/').filter(Boolean).pop();
      const id = parseInt(pokemonId || '0');
      return await fetchPokemonById(id, false);
    } catch (err) {
      console.error(`Error fetching pokemon ${item.name}:`, err);
      return null;
    }
  });
  
  const results = await Promise.all(promises);
  return results.filter((p): p is PokemonWithSpecies => p !== null);
}

export async function fetchPokemonsBatch(startIndex: number, batchSize: number = BATCH_SIZE, onProgress?: (loaded: number, total: number) => void): Promise<{ pokemons: PokemonWithSpecies[]; total: number; hasMore: boolean }> {
  const cachedCount = getCache<number>(CACHE_KEY_POKEMONS_COUNT);
  let totalCount = cachedCount || 1025;
  
  const cached = getCache<PokemonWithSpecies[]>(CACHE_KEY_POKEMONS);
  const alreadyLoaded = cached?.length || 0;
  
  if (cached && startIndex < alreadyLoaded) {
    const batch = cached.slice(startIndex, startIndex + batchSize);
    if (onProgress) {
      onProgress(Math.min(startIndex + batch.length, totalCount), totalCount);
    }
    return {
      pokemons: batch,
      total: totalCount,
      hasMore: startIndex + batch.length < totalCount
    };
  }
  
  if (!cached || cached.length === 0) {
    const response = await fetch(`${POKEAPI_BASE_URL}/pokemon?limit=1025`);
    if (!response.ok) {
      throw new Error('Failed to fetch pokemons list');
    }
    const data: PokemonListResponse = await response.json();
    totalCount = data.count;
    setCache(CACHE_KEY_POKEMONS_COUNT, totalCount);
    
    const listItems = data.results;
    const batch = await fetchPokemonBatch(listItems, startIndex, batchSize);
    
    const newCached = [...(cached || []), ...batch];
    setCache(CACHE_KEY_POKEMONS, newCached);
    
    if (onProgress) {
      onProgress(Math.min(startIndex + batch.length, totalCount), totalCount);
    }
    
    return {
      pokemons: batch,
      total: totalCount,
      hasMore: startIndex + batch.length < totalCount
    };
  }
  
  const listResponse = await fetch(`${POKEAPI_BASE_URL}/pokemon?limit=1025`);
  if (!listResponse.ok) {
    throw new Error('Failed to fetch pokemons list');
  }
  const listData: PokemonListResponse = await listResponse.json();
  totalCount = listData.count;
  setCache(CACHE_KEY_POKEMONS_COUNT, totalCount);
  
  const listItems = listData.results;
  const batch = await fetchPokemonBatch(listItems, startIndex, batchSize);
  
  const newCached = [...cached, ...batch];
  setCache(CACHE_KEY_POKEMONS, newCached);
  
  if (onProgress) {
    onProgress(Math.min(startIndex + batch.length, totalCount), totalCount);
  }
  
  return {
    pokemons: batch,
    total: totalCount,
    hasMore: startIndex + batch.length < totalCount
  };
}

export async function fetchAllPokemons(onProgress?: (loaded: number, total: number) => void): Promise<PokemonWithSpecies[]> {
  const cached = getCache<PokemonWithSpecies[]>(CACHE_KEY_POKEMONS);
  if (cached && cached.length > 0) {
    if (onProgress) {
      const total = getCache<number>(CACHE_KEY_POKEMONS_COUNT) || cached.length;
      onProgress(cached.length, total);
    }
    return cached;
  }
  
  const response = await fetch(`${POKEAPI_BASE_URL}/pokemon?limit=1025`);
  if (!response.ok) {
    throw new Error('Failed to fetch pokemons list');
  }
  const data: PokemonListResponse = await response.json();
  
  const pokemons: PokemonWithSpecies[] = [];
  const total = data.count;
  setCache(CACHE_KEY_POKEMONS_COUNT, total);
  
  for (let i = 0; i < data.results.length; i += BATCH_SIZE) {
    const batch = await fetchPokemonBatch(data.results, i, BATCH_SIZE);
    pokemons.push(...batch);
    
    if (onProgress) {
      onProgress(Math.min(i + batch.length, total), total);
    }
    
    if (i + BATCH_SIZE < data.results.length) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  
  setCache(CACHE_KEY_POKEMONS, pokemons);
  return pokemons;
}

export async function fetchPokemonById(id: number, cacheIndividual: boolean = true): Promise<PokemonWithSpecies> {
  if (cacheIndividual) {
    const cached = getCache<PokemonWithSpecies>(`pokemon_${id}`);
    if (cached) {
      return cached;
    }
  }
  
  const pokemonResponse = await fetch(`${POKEAPI_BASE_URL}/pokemon/${id}`);
  
  if (!pokemonResponse.ok) {
    throw new Error(`Failed to fetch pokemon ${id}`);
  }
  
  const pokemon: Pokemon = await pokemonResponse.json();
  
  let speciesData: PokemonSpecies | undefined;
  try {
    const speciesResponse = await fetch(`${POKEAPI_BASE_URL}/pokemon-species/${id}`);
    if (speciesResponse.ok) {
      speciesData = await speciesResponse.json();
    }
  } catch (err) {
    console.warn(`Failed to fetch species for pokemon ${id}:`, err);
  }
  
  const result = {
    ...pokemon,
    speciesData,
  };
  
  if (cacheIndividual) {
    setCache(`pokemon_${id}`, result);
  }
  
  return result;
}

export async function searchPokemonByName(query: string): Promise<PokemonWithSpecies | null> {
  try {
    const lowerQuery = query.toLowerCase().trim();
    
    // Vérifier d'abord le cache
    const cached = getCache<PokemonWithSpecies>(`pokemon_search_${lowerQuery}`);
    if (cached) {
      return cached;
    }
    
    // Essayer de chercher directement par nom
    const pokemonResponse = await fetch(`${POKEAPI_BASE_URL}/pokemon/${lowerQuery}`);
    
    if (!pokemonResponse.ok) {
      return null;
    }
    
    const pokemon: Pokemon = await pokemonResponse.json();
    
    let speciesData: PokemonSpecies | undefined;
    try {
      const speciesResponse = await fetch(`${POKEAPI_BASE_URL}/pokemon-species/${pokemon.id}`);
      if (speciesResponse.ok) {
        speciesData = await speciesResponse.json();
      }
    } catch (err) {
      console.warn(`Failed to fetch species for pokemon ${pokemon.id}:`, err);
    }
    
    const result = {
      ...pokemon,
      speciesData,
    };
    
    // Mettre en cache le résultat
    setCache(`pokemon_search_${lowerQuery}`, result);
    setCache(`pokemon_${pokemon.id}`, result);
    
    return result;
  } catch (error) {
    return null;
  }
}

export async function fetchAllTypes(): Promise<Type[]> {
  const cached = getCache<Type[]>('types_all');
  if (cached) {
    return cached;
  }
  
  const response = await fetch(`${POKEAPI_BASE_URL}/type?limit=100`);
  if (!response.ok) {
    throw new Error('Failed to fetch types list');
  }
  const data: TypeListResponse = await response.json();
  
  const typePromises = data.results
    .filter(type => !['unknown', 'shadow'].includes(type.name))
    .map(async (item) => {
      const typeId = item.url.split('/').filter(Boolean).pop();
      return fetchTypeById(parseInt(typeId || '0'));
    });
  
  const types = await Promise.all(typePromises);
  setCache('types_all', types);
  return types;
}

export async function fetchTypeById(id: number): Promise<Type> {
  const response = await fetch(`${POKEAPI_BASE_URL}/type/${id}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch type ${id}`);
  }
  return response.json();
}

interface TypeResponse {
  pokemon: {
    pokemon: {
      name: string;
      url: string;
    };
  }[];
}

export async function fetchPokemonsByType(typeName: string): Promise<PokemonWithSpecies[]> {
  try {
    // Trouver l'ID du type
    const types = await fetchAllTypes();
    const type = types.find(t => t.name === typeName);
    if (!type) {
      return [];
    }

    // Récupérer tous les Pokémon de ce type
    const response = await fetch(`${POKEAPI_BASE_URL}/type/${type.id}`);
    if (!response.ok) {
      return [];
    }

    const typeData: TypeResponse = await response.json();
    
    // Extraire les IDs des Pokémon
    const pokemonIds = typeData.pokemon.map(item => {
      const urlParts = item.pokemon.url.split('/').filter(Boolean);
      return parseInt(urlParts[urlParts.length - 1]);
    }).filter(id => !isNaN(id) && id > 0);

    // Charger les Pokémon par batch pour éviter de surcharger l'API
    const pokemons: PokemonWithSpecies[] = [];
    const batchSize = 20;
    
    for (let i = 0; i < pokemonIds.length; i += batchSize) {
      const batch = pokemonIds.slice(i, i + batchSize);
      const promises = batch.map(id => fetchPokemonById(id, true));
      const results = await Promise.allSettled(promises);
      
      results.forEach(result => {
        if (result.status === 'fulfilled') {
          pokemons.push(result.value);
        }
      });
      
      // Petit délai pour ne pas surcharger l'API
      if (i + batchSize < pokemonIds.length) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    return pokemons;
  } catch (error) {
    console.error('Error fetching pokemons by type:', error);
    return [];
  }
}

export function getLocalizedName(names: { language: { name: string }; name: string }[] | undefined, language: string): string {
  if (!names || !Array.isArray(names) || names.length === 0) {
    return '';
  }
  
  const languageMap: { [key: string]: string } = {
    'fr': 'fr',
    'en': 'en',
    'es': 'es',
    'de': 'de',
    'it': 'it',
    'ja': 'ja-Hrkt',
  };
  
  const targetLang = languageMap[language] || 'en';
  const localized = names.find(n => n?.language?.name === targetLang);
  return localized?.name || names.find(n => n?.language?.name === 'en')?.name || '';
}

export function localizePokemon(pokemon: PokemonWithSpecies, types: Type[], language: string): LocalizedPokemon {
  const localizedName = pokemon.speciesData 
    ? getLocalizedName(pokemon.speciesData.names, language)
    : pokemon.name;
  
  const originalTypes = (pokemon.types || []).map(t => t?.type?.name || '').filter(Boolean);
  const localizedTypes = (pokemon.types || []).map(t => {
    if (!t?.type?.name) return '';
    const typeData = types.find(type => type.name === t.type.name);
    if (typeData) {
      const localized = getLocalizedName(typeData.names, language);
      return localized || t.type.name;
    }
    return t.type.name;
  }).filter(Boolean);
  
  const localizedMoves = (pokemon.moves || []).map(m => m?.move?.name || '').filter(Boolean);
  
  const crimes = generateCrimesForPokemon(pokemon);
  
  return {
    id: pokemon.id,
    name: pokemon.name || '',
    localizedName: localizedName || pokemon.name || '',
    types: localizedTypes,
    originalTypes: originalTypes,
    weight: pokemon.weight ? pokemon.weight / 10 : 0,
    height: pokemon.height ? pokemon.height / 10 : 0,
    moves: localizedMoves,
    image: pokemon.sprites?.front_default || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`,
    crimes: crimes,
  };
}