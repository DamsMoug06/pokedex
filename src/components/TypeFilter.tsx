'use client';

import { useState, useEffect } from 'react';
import { Type } from '@/types/pokemon';
import { fetchAllTypes, getLocalizedName } from '@/utils/pokeapi';
import { useLanguage } from '@/contexts/LanguageContext';
import styles from './TypeFilter.module.css';

interface TypeFilterProps {
  onTypeChange: (type: string) => void;
}

const STORAGE_KEY = 'pokedex_type_filter';

export default function TypeFilter({ onTypeChange }: TypeFilterProps) {
  const { language } = useLanguage();
  const [types, setTypes] = useState<Type[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<string>('');

  useEffect(() => {
    const loadTypes = async () => {
      try {
        const data = await fetchAllTypes();
        setTypes(data);
        const savedType = localStorage.getItem(STORAGE_KEY);
        if (savedType) {
          setSelectedType(savedType);
          onTypeChange(savedType);
        }
      } catch (err) {
        console.error('Error loading types:', err);
      } finally {
        setLoading(false);
      }
    };

    loadTypes();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSelectedType(value);
    localStorage.setItem(STORAGE_KEY, value);
    onTypeChange(value);
  };

  if (loading) {
    return null;
  }

  return (
    <div className={styles.container}>
      <label htmlFor="type-select" className={styles.label}>
        Filtrer par type:
      </label>
      <select
        id="type-select"
        value={selectedType}
        onChange={handleChange}
        className={styles.select}
      >
        <option value="">Tous les types</option>
        {types.map((type) => {
          const typeName = getLocalizedName(type.names, language) || type.name || '';
          return (
            <option key={type.id} value={type.name}>
              {typeName}
            </option>
          );
        })}
      </select>
    </div>
  );
}
