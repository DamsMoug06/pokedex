'use client';

import Link from 'next/link';
import { LocalizedPokemon } from '@/types/pokemon';
import { getCrimeLevelColor, getCrimeLevelLabel } from '@/utils/crimes';
import { usePokemonCache } from '@/contexts/PokemonCacheContext';
import styles from './PokemonCard.module.css';

interface PokemonCardProps {
  pokemon: LocalizedPokemon;
}

export default function PokemonCard({ pokemon }: PokemonCardProps) {
  const { setScrollPosition } = usePokemonCache();
  
  const formatId = (id: number) => {
    return String(id).padStart(3, '0');
  };

  const handleClick = () => {
    // Sauvegarder la position de scroll dans le contexte
    setScrollPosition(window.scrollY);
  };

  return (
    <Link href={`/pokemon/${pokemon.id}`} className={styles.card} onClick={handleClick}>
      <div className={styles.imageContainer}>
        <img
          src={pokemon.image}
          alt={pokemon.localizedName}
          className={styles.image}
        />
      </div>
      <div className={styles.info}>
        <h3 className={styles.name}>
          {formatId(pokemon.id)} {pokemon.localizedName}
        </h3>
        <div className={styles.types}>
          {pokemon.types.map((type, index) => (
            <span key={index} className={styles.type}>
              {type}
            </span>
          ))}
        </div>
        {pokemon.crimes && pokemon.crimes.length > 0 && (
          <div className={styles.crimes}>
            {pokemon.crimes.slice(0, 2).map((crime, index) => (
              <span
                key={index}
                className={styles.crime}
                style={{ borderColor: getCrimeLevelColor(crime.level) }}
                title={`${crime.description} - ${getCrimeLevelLabel(crime.level)}`}
              >
                {getCrimeLevelLabel(crime.level)}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}