import React from 'react';

interface WaterReflectionProps {
  /** Whether the sheen sweeps softly on hover or continuously */
  mode?: 'hover' | 'ambient';
  className?: string;
}

/**
 * Specular optical light reflection overlay for Liquid Water Glass surfaces.
 */
export const WaterReflection: React.FC<WaterReflectionProps> = ({
  mode = 'hover',
  className = '',
}) => {
  return (
    <span
      className={`rns-water-reflection is-${mode} ${className}`.trim()}
      aria-hidden="true"
    />
  );
};
