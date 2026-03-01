'use client';

import { useState, useMemo, useEffect } from 'react';
import LanguageSelector from '@/components/LanguageSelector';
import SearchBar from '@/components/SearchBar';
import TypeFilter from '@/components/TypeFilter';
import PokemonList from '@/components/PokemonList';
import PokedexOpening from '@/components/PokedexOpening';
import AnimatedBackground from '@/components/AnimatedBackground';
import { useAnimation } from '@/contexts/AnimationContext';
import styles from './page.module.css';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const { hasSeenOpening, setHasSeenOpening, isInitialized } = useAnimation();
  const [showOpening, setShowOpening] = useState(false);

  useEffect(() => {
    if (isInitialized && !hasSeenOpening) {
      setShowOpening(true);
    }
  }, [isInitialized, hasSeenOpening]);

  const stats = useMemo(() => {
    return {
      total: 1025,
      seen: 1025,
      caught: 1025,
    };
  }, []);

  const handleOpeningComplete = () => {
    setShowOpening(false);
    setHasSeenOpening(true);
  };

  if (!isInitialized) {
    return (
      <>
        <AnimatedBackground />
        <div className={styles.page}>
          <main className={styles.main}>
            <div className={styles.header}>
              <div className={styles.headerTitle}>
                <span className={styles.headerArrow}>→</span>
                INTERMON
              </div>
              <div className={styles.stats}>
                <div className={styles.stat}>
                  POKÉMON VUS {stats.seen}
                </div>
                <div className={styles.stat}>
                  POKÉMON PRIS {stats.caught}
                </div>
              </div>
            </div>
            <LanguageSelector />
            <SearchBar onSearch={setSearchQuery} />
            <TypeFilter onTypeChange={setSelectedType} />
            <PokemonList searchQuery={searchQuery} selectedType={selectedType} />
          </main>
        </div>
      </>
    );
  }

  if (showOpening) {
    return (
      <>
        <AnimatedBackground />
        <PokedexOpening onComplete={handleOpeningComplete} />
      </>
    );
  }

  return (
    <>
      <AnimatedBackground />
      <div className={styles.page}>
        <main className={styles.main}>
          <div className={styles.header}>
            <div className={styles.headerTitle}>
              <span className={styles.headerArrow}>→</span>
              INTERMON
            </div>
            <div className={styles.stats}>
              <div className={styles.stat}>
                POKÉMON VUS {stats.seen}
              </div>
              <div className={styles.stat}>
                POKÉMON PRIS {stats.caught}
              </div>
              <div className={styles.stat} onClick={() => window.open('https://www.interpol.int/fr/Notre-action/Notices/Notices-rouges/Voir-les-notices-rouges', '_blank')} style={{ cursor: 'pointer' }}>
                Voir plus
              </div>
            </div>
          </div>
          <LanguageSelector />
          <SearchBar onSearch={setSearchQuery} />
          <TypeFilter onTypeChange={setSelectedType} />
          <PokemonList searchQuery={searchQuery} selectedType={selectedType} />
        </main>
      </div>
    </>
  );
}