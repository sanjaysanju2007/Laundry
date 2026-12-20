import React from 'react';
import {
  LiquidGlassNavigation,
  type LiquidGlassNavigationProps,
} from './LiquidGlassNavigation';

export { LiquidGlassNavigation };
export type { LiquidGlassNavigationProps };

export const FloatingNav: React.FC<LiquidGlassNavigationProps> = (props) => {
  return <LiquidGlassNavigation {...props} />;
};
