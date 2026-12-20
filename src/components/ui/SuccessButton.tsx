import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export type SuccessButtonState = 'idle' | 'loading' | 'success' | 'error';

interface SuccessButtonProps {
  state: SuccessButtonState;
  idleLabel: React.ReactNode;
  loadingLabel?: string;
  successLabel?: string;
  errorLabel?: string;
  onClick: () => void;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const BURST_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export const SuccessButton: React.FC<SuccessButtonProps> = ({
  state,
  idleLabel,
  loadingLabel = 'Confirming...',
  successLabel = 'Booking confirmed!',
  errorLabel = 'Try again',
  onClick,
  disabled = false,
  fullWidth = false,
  className = '',
  style,
}) => {
  const reducedMotion = useReducedMotion();
  const isBusy = state === 'loading';

  return (
    <motion.button
      type="button"
      disabled={disabled || isBusy || state === 'success'}
      onClick={onClick}
      whileTap={reducedMotion || isBusy ? undefined : { scale: 0.96 }}
      transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
      className={`rns-btn rns-success-btn is-${state} ${className}`.trim()}
      style={{
        width: fullWidth ? '100%' : undefined,
        ...style,
      }}
      aria-live="polite"
    >
      {/* Expanding success ring & subtle particles */}
      {!reducedMotion && state === 'success' && (
        <>
          <motion.span
            className="rns-success-ring"
            aria-hidden="true"
            initial={{ scale: 0.5, opacity: 0.85 }}
            animate={{ scale: 2.1, opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          />
          <span className="rns-success-particles" aria-hidden="true">
            {BURST_ANGLES.map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <motion.span
                  key={deg}
                  className="rns-success-dot"
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{
                    x: Math.cos(rad) * 28,
                    y: Math.sin(rad) * 18,
                    scale: 0,
                    opacity: 0,
                  }}
                  transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                />
              );
            })}
          </span>
        </>
      )}

      <AnimatePresence mode="wait" initial={false}>
        {state === 'loading' && (
          <motion.span
            key="loading"
            className="rns-success-content"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
          >
            <Loader2 size={16} className="rns-spin" />
            <span>{loadingLabel}</span>
          </motion.span>
        )}

        {state === 'success' && (
          <motion.span
            key="success"
            className="rns-success-content"
            initial={{ opacity: 0, scale: 0.82 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          >
            <Check size={17} strokeWidth={2.8} />
            <span>{successLabel}</span>
          </motion.span>
        )}

        {state === 'error' && (
          <motion.span
            key="error"
            className="rns-success-content"
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: [0, -4, 4, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
          >
            <AlertCircle size={16} />
            <span>{errorLabel}</span>
          </motion.span>
        )}

        {state === 'idle' && (
          <motion.span
            key="idle"
            className="rns-success-content"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
          >
            {idleLabel}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
};
