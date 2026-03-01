'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { PokemonWithSpecies, Type } from '@/types/pokemon';
import { fetchPokemonById, fetchAllTypes, localizePokemon } from '@/utils/pokeapi';
import { useLanguage } from '@/contexts/LanguageContext';
import { getCrimeLevelColor, getCrimeLevelLabel } from '@/utils/crimes';
import MovesDialog from '@/components/MovesDialog';
import styles from './page.module.css';

export default function PokemonDetail() {
  const params = useParams();
  const router = useRouter();
  const { language } = useLanguage();
  const [pokemon, setPokemon] = useState<PokemonWithSpecies | null>(null);
  const [types, setTypes] = useState<Type[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const pokemonId = parseInt(params.id as string);
        
        if (isNaN(pokemonId) || pokemonId <= 0) {
          router.push('/404');
          return;
        }

        const [pokemonData, typesData] = await Promise.all([
          fetchPokemonById(pokemonId),
          fetchAllTypes(),
        ]);

        setPokemon(pokemonData);
        setTypes(typesData);
      } catch (err) {
        console.error('Error fetching data:', err);
        router.push('/404');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [params.id, router]);

  if (loading) {
    return (
      <div className={styles.loaderContainer}>
        <div className={styles.loader}></div>
        <p>Chargement...</p>
      </div>
    );
  }

  if (!pokemon) {
    return null;
  }

  const localized = localizePokemon(pokemon, types, language);

  return (
    <div className={styles.container}>
      <Link href="/" className={styles.backButton}>
        ← Retour
      </Link>
      <div className={styles.content}>
        <div className={styles.imageSection}>
          <Image
            src={localized.image}
            alt={localized.localizedName}
            width={300}
            height={300}
            className={styles.image}
          />
        </div>
        <div className={styles.infoSection}>
          <h1 className={styles.name}>
            #{localized.id} {localized.localizedName}
          </h1>
          <div className={styles.types}>
            {localized.types.map((type, index) => (
              <span key={index} className={styles.type}>
                {type}
              </span>
            ))}
          </div>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Poids:</span>
              <span className={styles.statValue}>{localized.weight} kg</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Taille:</span>
              <span className={styles.statValue}>{localized.height} m</span>
            </div>
          </div>
          {localized.crimes && localized.crimes.length > 0 && (
            <div className={styles.crimesSection}>
              <h3 className={styles.crimesTitle}>CRIMES COMMIS</h3>
              <div className={styles.crimesList}>
                {localized.crimes.map((crime, index) => (
                  <div key={index} className={styles.crimeItem}>
                    <span
                      className={styles.crimeLevel}
                      style={{ borderColor: getCrimeLevelColor(crime.level) }}
                    >
                      {getCrimeLevelLabel(crime.level)}
                    </span>
                    <span className={styles.crimeDescription}>{crime.description}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <button
            onClick={() => setIsDialogOpen(true)}
            className={styles.movesButton}
          >
            Voir les moves
          </button>
        </div>
      </div>
      <MovesDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        moves={localized.moves}
      />
    </div>
  );
}