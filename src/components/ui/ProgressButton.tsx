import React from 'react';
import { motion } from 'framer-motion';

interface ProgressButtonProps {
  /** 0 to 100 */
  progress: number;
  label: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}

export const ProgressButton: React.FC<ProgressButtonProps> = ({
  progress,
  label,
  onClick,
  disabled = false,
  fullWidth = false,
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(100, progress));
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`rns-btn rns-progress-btn ${className}`.trim()}
      style={{ width: fullWidth ? '100%' : undefined }}
    >
      <motion.span
        className="rns-progress-fill"
        initial={false}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
      />
      <span className="rns-progress-label">{label}</span>
    </button>
  );
};
