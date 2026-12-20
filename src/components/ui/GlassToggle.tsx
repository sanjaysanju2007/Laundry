import React from 'react';
import { motion } from 'framer-motion';
import { useUISound } from '../../hooks/useUISound';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface GlassToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
  disabled?: boolean;
}

export const GlassToggle: React.FC<GlassToggleProps> = ({
  checked,
  onChange,
  ariaLabel,
  disabled = false,
}) => {
  const { play } = useUISound();
  const reducedMotion = useReducedMotion();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => {
        play('tap');
        onChange(!checked);
      }}
      className={`rns-glass-toggle ${checked ? 'is-on' : ''}`}
    >
      <motion.span
        className="rns-glass-toggle-thumb"
        animate={{ x: checked ? 20 : 0 }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { type: 'spring', stiffness: 460, damping: 30 }
        }
      />
    </button>
  );
};
