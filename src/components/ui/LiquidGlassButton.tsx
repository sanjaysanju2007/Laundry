import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

export type LiquidGlassButtonVariant = 'primary' | 'glass' | 'liquid' | 'soft' | 'ghost';
export type LiquidGlassButtonSize = 'sm' | 'md' | 'lg';

interface LiquidGlassButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: LiquidGlassButtonVariant;
  size?: LiquidGlassButtonSize;
  fullWidth?: boolean;
  iconOnly?: boolean;
  children: React.ReactNode;
}

const variantClasses: Record<LiquidGlassButtonVariant, string> = {
  primary: 'rns-btn rns-btn-primary',
  glass: 'rns-btn rns-btn-glass',
  liquid: 'rns-btn rns-btn-liquid',
  soft: 'rns-btn rns-btn-soft',
  ghost: 'rns-btn rns-btn-ghost',
};

const sizeStyles: Record<LiquidGlassButtonSize, React.CSSProperties> = {
  sm: { minHeight: 38, padding: '0 14px', fontSize: 12.5 },
  md: { minHeight: 44, padding: '0 18px', fontSize: 14 },
  lg: { minHeight: 50, padding: '0 24px', fontSize: 15 },
};

export const LiquidGlassButton: React.FC<LiquidGlassButtonProps> = ({
  variant = 'glass',
  size = 'md',
  fullWidth = false,
  iconOnly = false,
  className = '',
  style,
  children,
  type = 'button',
  ...rest
}) => {
  return (
    <motion.button
      type={type}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className={`${variantClasses[variant]} ${iconOnly ? 'rns-btn-icon' : ''} ${className}`.trim()}
      style={{
        ...(iconOnly ? {} : sizeStyles[size]),
        ...(fullWidth ? { width: '100%' } : {}),
        flexShrink: 0,
        ...style,
      }}
      {...rest}
    >
      {children}
    </motion.button>
  );
};
