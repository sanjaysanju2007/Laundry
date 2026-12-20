import React from 'react';
import { motion } from 'framer-motion';

interface AnimatedPageTransitionProps {
  pageKey: string;
  direction?: number;
  children: React.ReactNode;
  className?: string;
}

export const AnimatedPageTransition: React.FC<AnimatedPageTransitionProps> = ({
  pageKey,
  direction = 0,
  children,
  className = '',
}) => {
  const xOffset = direction === 0 ? 0 : direction > 0 ? 18 : -18;

  return (
    <motion.div
      key={pageKey}
      className={className}
      initial={{ opacity: 0, x: xOffset, y: direction === 0 ? 8 : 0 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, x: -xOffset * 0.6, y: direction === 0 ? -4 : 0 }}
      transition={{
        duration: 0.28,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ willChange: 'transform, opacity' }}
    >
      {children}
    </motion.div>
  );
};
