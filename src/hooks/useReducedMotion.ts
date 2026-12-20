import { useReducedMotion as useFramerReducedMotion } from 'framer-motion';

/**
 * Returns whether reduced motion is preferred via OS accessibility settings
 * or an enclosing Framer Motion <MotionConfig reducedMotion="always">.
 */
export function useReducedMotion(): boolean {
  return Boolean(useFramerReducedMotion());
}
