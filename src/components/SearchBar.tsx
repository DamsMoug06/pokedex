'use client';

import { useState, useEffect } from 'react';
import styles from './SearchBar.module.css';

interface SearchBarProps {
  onSearch: (query: string) => void;
}

const STORAGE_KEY = 'pokedex_search';

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const savedQuery = localStorage.getItem(STORAGE_KEY);
    if (savedQuery) {
      setQuery(savedQuery);
      onSearch(savedQuery);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    localStorage.setItem(STORAGE_KEY, value);
    onSearch(value);
  };

  return (
    <div className={styles.container}>
      <input
        type="text"
        placeholder="Rechercher un pokemon..."
        value={query}
        onChange={handleChange}
        className={styles.input}
      />
    </div>
  );
}
