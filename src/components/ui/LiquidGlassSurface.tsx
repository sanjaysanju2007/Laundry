import React, { useCallback, useState } from 'react';
import { WaterReflection } from './WaterReflection';

export type LiquidGlassMaterial = 'crystal' | 'aqua' | 'liquid' | 'pearl' | 'deep';

interface LiquidGlassSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  material?: LiquidGlassMaterial;
  interactive?: boolean;
  reflection?: 'hover' | 'ambient' | 'none';
  radius?: number | string;
  children: React.ReactNode;
}

/**
 * Five-material Liquid Water Glass primitive:
 * - crystal: Clear translucent glass with crisp specular rim
 * - aqua:    Gentle Ocean Blue & Fresh Teal tinted glass
 * - liquid:  Organic edges, fluid highlights & light refraction sheen
 * - pearl:   Soft white translucent surface for readable content
 * - deep:    Deep ocean-blue translucent glass for primary controls
 */
export const LiquidGlassSurface: React.FC<LiquidGlassSurfaceProps> = ({
  material = 'crystal',
  interactive = false,
  reflection = interactive ? 'hover' : 'none',
  radius,
  className = '',
  style,
  onPointerMove,
  children,
  ...rest
}) => {
  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (interactive) {
        const rect = e.currentTarget.getBoundingClientRect();
        setCoords({
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100,
        });
      }
      onPointerMove?.(e);
    },
    [interactive, onPointerMove]
  );

  return (
    <div
      className={`rns-surface-glass rns-mat-${material} ${interactive ? 'is-interactive' : ''} ${className}`.trim()}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setCoords(null)}
      style={{
        borderRadius: radius,
        ...(coords
          ? ({
              '--rns-spec-x': `${coords.x}%`,
              '--rns-spec-y': `${coords.y}%`,
            } as React.CSSProperties)
          : {}),
        ...style,
      }}
      {...rest}
    >
      {reflection !== 'none' && <WaterReflection mode={reflection} />}
      {interactive && coords && <span className="rns-surface-specular" aria-hidden="true" />}
      <div className="rns-surface-content">{children}</div>
    </div>
  );
};
