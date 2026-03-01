'use client';

import { useState, useEffect } from 'react';
import styles from './PokedexOpening.module.css';

interface PokedexOpeningProps {
  onComplete: () => void;
}

export default function PokedexOpening({ onComplete }: PokedexOpeningProps) {
  const [stage, setStage] = useState(0);
  const [screenGlow, setScreenGlow] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStage(1), 200),
      setTimeout(() => setStage(2), 600),
      setTimeout(() => setStage(3), 1200),
      setTimeout(() => setStage(4), 2000),
      setTimeout(() => setStage(5), 2800),
      setTimeout(() => onComplete(), 3500),
    ];

    return () => timers.forEach(timer => clearTimeout(timer));
  }, [onComplete]);

  useEffect(() => {
    if (stage >= 2) {
      const interval = setInterval(() => {
        setScreenGlow(prev => (prev + 1) % 3);
      }, 300);
      return () => clearInterval(interval);
    }
  }, [stage]);

  return (
    <div className={`${styles.overlay} ${stage >= 5 ? styles.fadeOut : ''}`}>
      <div className={styles.pokedexContainer}>
        <div className={`${styles.pokedex} ${stage >= 1 ? styles.open : ''}`}>
          <div className={styles.topHalf}>
            <div className={`${styles.screen} ${stage >= 2 ? styles.powerOn : ''} ${screenGlow === 0 ? styles.glow1 : screenGlow === 1 ? styles.glow2 : styles.glow3}`}>
              <div className={styles.screenInner}>
                <div className={`${styles.logo} ${stage >= 3 ? styles.appear : ''}`}>
                  <div className={styles.logoTop}>POKÉ</div>
                  <div className={styles.logoBottom}>DEX</div>
                  <div className={styles.logoSubtitle}>NATIONAL</div>
                </div>
                <div className={`${styles.scanLines} ${stage >= 3 ? styles.active : ''}`}></div>
                <div className={`${styles.gridPattern} ${stage >= 3 ? styles.active : ''}`}></div>
                <div className={`${styles.pixelNoise} ${stage >= 3 ? styles.active : ''}`}></div>
              </div>
            </div>
            <div className={styles.screenBorder}></div>
          </div>
          <div className={styles.bottomHalf}>
            <div className={styles.hinge}></div>
            <div className={styles.controls}>
              <div className={styles.button}></div>
              <div className={styles.dPad}>
                <div className={styles.dPadUp}></div>
                <div className={styles.dPadCenter}>
                  <div className={styles.dPadLeft}></div>
                  <div className={styles.dPadRight}></div>
                </div>
                <div className={styles.dPadDown}></div>
              </div>
            </div>
          </div>
        </div>
        <div className={`${styles.light} ${stage >= 4 ? styles.active : ''}`}></div>
      </div>
    </div>
  );
}