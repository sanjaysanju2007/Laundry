import React, { useCallback, useState } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { useUISound, type UISoundKind } from '../../hooks/useUISound';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export type LiquidButtonVariant =
  | 'liquid-fill'
  | 'elastic-icon'
  | 'press-3d'
  | 'magnetic'
  | 'border-draw'
  | 'ripple'
  | 'text-reveal'
  | 'floating-glass';

interface RippleSpec {
  id: number;
  x: number;
  y: number;
}

interface LiquidButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: LiquidButtonVariant;
  sound?: UISoundKind | 'none';
  fullWidth?: boolean;
  children: React.ReactNode;
}

export const LiquidButton: React.FC<LiquidButtonProps> = ({
  variant = 'liquid-fill',
  sound = 'tap',
  fullWidth = false,
  className = '',
  style,
  onClick,
  onPointerMove,
  children,
  type = 'button',
  ...rest
}) => {
  const { play } = useUISound();
  const reducedMotion = useReducedMotion();
  const [ripples, setRipples] = useState<RippleSpec[]>([]);
  const [mag, setMag] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (sound !== 'none') play(sound);
      if (variant === 'ripple' && !reducedMotion) {
        const rect = e.currentTarget.getBoundingClientRect();
        const id = Date.now();
        setRipples((prev) => [
          ...prev.slice(-2),
          { id, x: e.clientX - rect.left, y: e.clientY - rect.top },
        ]);
        setTimeout(() => {
          setRipples((prev) => prev.filter((r) => r.id !== id));
        }, 520);
      }
      onClick?.(e);
    },
    [sound, play, variant, reducedMotion, onClick]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (variant === 'magnetic' && !reducedMotion && e.pointerType === 'mouse') {
        const rect = e.currentTarget.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        setMag({ x: dx * 3.5, y: dy * 2.5 });
      }
      onPointerMove?.(e);
    },
    [variant, reducedMotion, onPointerMove]
  );

  return (
    <motion.button
      type={type}
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => variant === 'magnetic' && setMag({ x: 0, y: 0 })}
      animate={variant === 'magnetic' ? { x: mag.x, y: mag.y } : undefined}
      whileTap={reducedMotion ? undefined : { scale: variant === 'press-3d' ? 0.96 : 0.97 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className={`rns-btn rns-lb rns-lb-${variant} ${className}`.trim()}
      style={{
        width: fullWidth ? '100%' : undefined,
        ...style,
      }}
      {...rest}
    >
      {variant === 'ripple' &&
        ripples.map((r) => (
          <span
            key={r.id}
            className="rns-lb-ripple-dot"
            style={{ left: r.x, top: r.y }}
            aria-hidden="true"
          />
        ))}
      <span className="rns-lb-label">{children}</span>
    </motion.button>
  );
};
