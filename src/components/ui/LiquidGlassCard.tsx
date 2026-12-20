import React from 'react';
import { LiquidGlassSurface, type LiquidGlassMaterial } from './LiquidGlassSurface';

interface LiquidGlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  material?: LiquidGlassMaterial;
  padding?: number | string;
  children: React.ReactNode;
}

export const LiquidGlassCard: React.FC<LiquidGlassCardProps> = ({
  material = 'pearl',
  padding = 16,
  className = '',
  style,
  children,
  ...rest
}) => {
  return (
    <LiquidGlassSurface
      material={material}
      interactive
      reflection="hover"
      radius={26}
      className={className}
      style={{ padding, ...style }}
      {...rest}
    >
      {children}
    </LiquidGlassSurface>
  );
};
