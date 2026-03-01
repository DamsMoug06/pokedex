'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

type AnimationContextType = {
  hasSeenOpening: boolean;
  setHasSeenOpening: (seen: boolean) => void;
  isInitialized: boolean;
};

const AnimationContext = createContext<AnimationContextType | undefined>(undefined);
const STORAGE_KEY = 'pokedex_has_seen_opening';

export function AnimationProvider({ children }: { children: ReactNode }) {
  const [hasSeenOpening, setHasSeenOpeningState] = useState<boolean>(false);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const seen = sessionStorage.getItem(STORAGE_KEY) === 'true';
      setHasSeenOpeningState(seen);
      setIsInitialized(true);
    }
  }, []);

  const setHasSeenOpening = (seen: boolean) => {
    setHasSeenOpeningState(seen);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(STORAGE_KEY, seen ? 'true' : 'false');
    }
  };

  return (
    <AnimationContext.Provider value={{ hasSeenOpening, setHasSeenOpening, isInitialized }}>
      {children}
    </AnimationContext.Provider>
  );
}

export function useAnimation() {
  const context = useContext(AnimationContext);
  if (context === undefined) {
    throw new Error('useAnimation must be used within an AnimationProvider');
  }
  return context;
}