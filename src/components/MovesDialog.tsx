'use client';

import { useEffect } from 'react';
import styles from './MovesDialog.module.css';

interface MovesDialogProps {
  isOpen: boolean;
  onClose: () => void;
  moves: string[];
}

export default function MovesDialog({ isOpen, onClose, moves }: MovesDialogProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>Moves</h2>
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>
        <div className={styles.content}>
          <ul className={styles.movesList}>
            {moves.map((move, index) => (
              <li key={index} className={styles.moveItem}>
                {move}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
