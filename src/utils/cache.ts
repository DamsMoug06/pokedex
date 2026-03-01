const CACHE_PREFIX = 'pokedex_';
const CACHE_EXPIRY = 7 * 24 * 60 * 60 * 1000;

interface CacheData<T> {
  data: T;
  timestamp: number;
}

export function setCache<T>(key: string, data: T): boolean {
  if (typeof window === 'undefined') return false;
  
  try {
    const cacheData: CacheData<T> = {
      data,
      timestamp: Date.now(),
    };
    const serialized = JSON.stringify(cacheData);
    
    if (serialized.length > 5 * 1024 * 1024) {
      console.warn(`Cache entry ${key} is too large (${(serialized.length / 1024 / 1024).toFixed(2)}MB), skipping cache`);
      return false;
    }
    
    localStorage.setItem(`${CACHE_PREFIX}${key}`, serialized);
    return true;
  } catch (err: any) {
    if (err.name === 'QuotaExceededError' || err.code === 22) {
      console.warn('LocalStorage quota exceeded, clearing old cache entries');
      try {
        clearOldCacheEntries();
        const cacheData: CacheData<T> = {
          data,
          timestamp: Date.now(),
        };
        localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(cacheData));
        return true;
      } catch (e) {
        console.warn(`Failed to cache ${key} after clearing old entries`);
        return false;
      }
    }
    console.warn('Failed to set cache:', err);
    return false;
  }
}

function clearOldCacheEntries(): void {
  if (typeof window === 'undefined') return;
  
  try {
    const keys = Object.keys(localStorage).filter(k => k.startsWith(CACHE_PREFIX));
    const entries: Array<{ key: string; timestamp: number }> = [];
    
    for (const key of keys) {
      try {
        const cached = localStorage.getItem(key);
        if (cached) {
          const cacheData = JSON.parse(cached);
          entries.push({ key, timestamp: cacheData.timestamp });
        }
      } catch {
        localStorage.removeItem(key);
      }
    }
    
    entries.sort((a, b) => a.timestamp - b.timestamp);
    
    for (let i = 0; i < Math.floor(entries.length / 2); i++) {
      localStorage.removeItem(entries[i].key);
    }
  } catch (err) {
    console.warn('Failed to clear old cache entries:', err);
  }
}

export function getCache<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const cached = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!cached) return null;
    
    const cacheData: CacheData<T> = JSON.parse(cached);
    const now = Date.now();
    
    if (now - cacheData.timestamp > CACHE_EXPIRY) {
      localStorage.removeItem(`${CACHE_PREFIX}${key}`);
      return null;
    }
    
    return cacheData.data;
  } catch (err) {
    console.warn('Failed to get cache:', err);
    return null;
  }
}

export function clearCache(key?: string): void {
  if (typeof window === 'undefined') return;
  
  if (key) {
    localStorage.removeItem(`${CACHE_PREFIX}${key}`);
  } else {
    Object.keys(localStorage)
      .filter(k => k.startsWith(CACHE_PREFIX))
      .forEach(k => localStorage.removeItem(k));
  }
}
