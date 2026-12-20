import React from 'react';

interface AquaBackgroundProps {
  /** Subtle background intensity for mobile stage or desktop root */
  variant?: 'mobile' | 'desktop';
  reducedMotion?: boolean;
}

/**
 * RINSELY AQUA — Atmospheric Liquid World
 * Pure GPU-composited ocean-blue & aqua caustic layers with zero heavy WebGL overhead.
 * Includes a lightweight SVG liquid refraction filter for high-impact glass accents.
 */
export const AquaBackground: React.FC<AquaBackgroundProps> = ({
  variant = 'desktop',
  reducedMotion = false,
}) => {
  return (
    <div
      className={`rns-aqua-world rns-aqua-${variant} ${reducedMotion ? 'is-static' : ''}`}
      aria-hidden="true"
    >
      {/* Hidden SVG refraction filter for subtle organic liquid distortion */}
      <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }}>
        <defs>
          <filter id="rns-liquid-refract" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012 0.018"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="6"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Soft drifting aqua caustic waves */}
      <div className="rns-aqua-wave rns-aqua-wave-1" />
      <div className="rns-aqua-wave rns-aqua-wave-2" />
      <div className="rns-aqua-wave rns-aqua-wave-3" />

      {/* Subtle crystalline floating glass ribbons */}
      <div className="rns-aqua-ribbon rns-aqua-ribbon-top" />
      <div className="rns-aqua-ribbon rns-aqua-ribbon-bottom" />
    </div>
  );
};
