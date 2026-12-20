import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useUISound } from '../../hooks/useUISound';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface ElasticFavoriteButtonProps {
  isFavorite: boolean;
  onToggle: (e: React.MouseEvent<HTMLButtonElement>) => void;
  size?: number;
  className?: string;
}

const BURST_ANGLES = [0, 60, 120, 180, 240, 300];

export const ElasticFavoriteButton: React.FC<ElasticFavoriteButtonProps> = ({
  isFavorite,
  onToggle,
  size = 15,
  className = '',
}) => {
  const { play } = useUISound();
  const reducedMotion = useReducedMotion();
  const [burstKey, setBurstKey] = useState(0);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const nextState = !isFavorite;
    if (nextState) {
      play('favorite');
      setBurstKey((k) => k + 1);
    } else {
      play('unlike');
    }
    onToggle(e);
  };

  return (
    <motion.button
      type="button"
      aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
      aria-pressed={isFavorite}
      onClick={handleClick}
      whileTap={reducedMotion ? undefined : { scale: 0.82 }}
      transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
      className={`rns-shop-fav-btn rns-elastic-fav ${isFavorite ? 'is-liked' : ''} ${className}`.trim()}
    >
      {/* Subtle 6-particle coral burst */}
      <AnimatePresence>
        {!reducedMotion && burstKey > 0 && isFavorite && (
          <span key={burstKey} className="rns-fav-burst" aria-hidden="true">
            {BURST_ANGLES.map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const tx = Math.cos(rad) * 18;
              const ty = Math.sin(rad) * 18;
              return (
                <motion.span
                  key={deg}
                  className="rns-fav-dot"
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{ x: tx, y: ty, scale: 0.15, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                />
              );
            })}
          </span>
        )}
      </AnimatePresence>

      <motion.span
        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
        animate={
          reducedMotion
            ? undefined
            : isFavorite
              ? { scale: [0.75, 1.24, 1] }
              : { scale: [1.08, 0.94, 1] }
        }
        transition={{
          duration: 0.36,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        <Heart
          size={size}
          fill={isFavorite ? '#FF6B6B' : 'none'}
          color={isFavorite ? '#FF6B6B' : '#172D3B'}
          strokeWidth={2.2}
        />
      </motion.span>
    </motion.button>
  );
};
