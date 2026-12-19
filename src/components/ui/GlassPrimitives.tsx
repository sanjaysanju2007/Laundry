import React from 'react';
import {
  CheckCircle2,
  Footprints,
  Layers,
  ShieldCheck,
  Shirt,
  Sparkles,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { formatINR } from '../../data/mockData';

export const RinselyLogo: React.FC<{ size?: 'sm' | 'md' | 'lg'; showTagline?: boolean }> = ({
  size = 'md',
  showTagline = false,
}) => {
  const iconSize = size === 'lg' ? 42 : size === 'sm' ? 24 : 30;
  const fontSize = size === 'lg' ? 26 : size === 'sm' ? 16 : 20;

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: size === 'lg' ? 12 : 8 }}>
      <div
        style={{
          width: iconSize,
          height: iconSize,
          borderRadius: size === 'lg' ? 14 : 10,
          background: 'linear-gradient(135deg, #125BCE 0%, #2878F0 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 20px -6px rgba(18, 91, 206, 0.45), inset 0 1.5px 1px rgba(255,255,255,0.5)',
          flexShrink: 0,
        }}
      >
        <svg
          width={iconSize * 0.58}
          height={iconSize * 0.58}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 2.5C12 2.5 5.5 10.2 5.5 14.8C5.5 18.5 8.4 21.5 12 21.5C15.6 21.5 18.5 18.5 18.5 14.8C18.5 10.2 12 2.5 12 2.5Z"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8.8 15.2C9.6 14.1 11 14.1 12 15C13 15.9 14.4 15.9 15.2 14.8"
            stroke="white"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div>
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize,
            letterSpacing: '-0.03em',
            color: 'var(--ink-graphite)',
            lineHeight: 1.05,
          }}
        >
          RINSELY
        </div>
        {showTagline && (
          <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 500, marginTop: 2 }}>
            Laundry, effortlessly.
          </div>
        )}
      </div>
    </div>
  );
};

export const ServiceIcon: React.FC<{ name: string; size?: number; color?: string }> = ({
  name,
  size = 20,
  color = '#2878F0',
}) => {
  switch (name) {
    case 'Sparkles':
      return <Sparkles size={size} color={color} strokeWidth={2} />;
    case 'Shirt':
      return <Shirt size={size} color={color} strokeWidth={2} />;
    case 'Wind':
      return <Wind size={size} color={color} strokeWidth={2} />;
    case 'Zap':
      return <Zap size={size} color={color} strokeWidth={2} />;
    case 'Footprints':
      return <Footprints size={size} color={color} strokeWidth={2} />;
    case 'Layers':
      return <Layers size={size} color={color} strokeWidth={2} />;
    default:
      return <Sparkles size={size} color={color} strokeWidth={2} />;
  }
};

export const StatusBadge: React.FC<{
  variant: 'active' | 'completed' | 'cancelled' | 'verified' | 'express' | 'eco' | 'demo';
  label?: string;
}> = ({ variant, label }) => {
  const styles: Record<string, { bg: string; color: string; defaultLabel: string }> = {
    active: { bg: 'var(--accent-blue-soft)', color: 'var(--accent-blue)', defaultLabel: 'In Progress' },
    completed: { bg: 'var(--success-soft)', color: 'var(--success-mint)', defaultLabel: 'Delivered' },
    cancelled: { bg: 'var(--danger-soft)', color: 'var(--danger-rose)', defaultLabel: 'Cancelled' },
    verified: { bg: 'rgba(40, 120, 240, 0.12)', color: '#125BCE', defaultLabel: 'Verified' },
    express: { bg: 'rgba(22, 184, 166, 0.14)', color: '#128275', defaultLabel: 'Express' },
    eco: { bg: 'rgba(113, 223, 208, 0.28)', color: '#128275', defaultLabel: 'Eco Care' },
    demo: { bg: 'rgba(32, 35, 49, 0.06)', color: 'var(--ink-secondary)', defaultLabel: 'Demo Preview' },
  };
  const cfg = styles[variant];
  return (
    <span className="rns-pill" style={{ background: cfg.bg, color: cfg.color }}>
      {variant === 'verified' && <ShieldCheck size={12} strokeWidth={2.4} />}
      {label ?? cfg.defaultLabel}
    </span>
  );
};

export const PriceDisplay: React.FC<{
  amount: number;
  unit?: string;
  size?: 'sm' | 'md' | 'lg';
}> = ({ amount, unit, size = 'md' }) => {
  const fontSize = size === 'lg' ? 22 : size === 'sm' ? 13 : 16;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 3 }}>
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize,
          color: 'var(--ink-graphite)',
        }}
      >
        {formatINR(amount)}
      </span>
      {unit && (
        <span style={{ fontSize: size === 'lg' ? 12 : 11, color: 'var(--ink-muted)', fontWeight: 500 }}>
          /{unit.replace(/^per\s+/i, '')}
        </span>
      )}
    </span>
  );
};

export const BottomSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, children }) => {
  if (!open) return null;

  return (
    <div className="rns-sheet-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="rns-sheet-panel" onClick={(e) => e.stopPropagation()}>
        <div className="rns-sheet-handle" />
        {(title || subtitle) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              padding: '6px 20px 14px',
              borderBottom: '1px solid rgba(32, 35, 49, 0.06)',
              gap: 12,
            }}
          >
            <div>
              {title && (
                <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink-graphite)' }}>{title}</h3>
              )}
              {subtitle && (
                <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 2 }}>{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rns-btn rns-btn-soft rns-btn-icon"
              style={{ width: 34, height: 34, flexShrink: 0 }}
            >
              <X size={16} />
            </button>
          </div>
        )}
        <div style={{ overflowY: 'auto', padding: '16px 20px max(28px, env(safe-area-inset-bottom))', flex: 1 }}>{children}</div>
      </div>
    </div>
  );
};

export const SuccessAnimation: React.FC<{
  title: string;
  subtitle: string;
  primaryActionLabel: string;
  onPrimaryAction: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}> = ({
  title,
  subtitle,
  primaryActionLabel,
  onPrimaryAction,
  secondaryActionLabel,
  onSecondaryAction,
}) => {
  return (
    <div
      className="rns-animate-in"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        padding: '28px 16px 12px',
      }}
    >
      <div
        style={{
          width: 84,
          height: 84,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(22,163,110,0.16) 0%, rgba(85,119,255,0.14) 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 18,
          boxShadow: '0 14px 32px -10px rgba(22, 163, 110, 0.35)',
        }}
      >
        <CheckCircle2 size={44} color="#16A36E" strokeWidth={2.2} />
      </div>
      <h3 style={{ fontSize: 22, fontWeight: 800, color: 'var(--ink-graphite)', marginBottom: 8 }}>
        {title}
      </h3>
      <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', lineHeight: 1.5, maxWidth: 300 }}>
        {subtitle}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', marginTop: 24 }}>
        <button type="button" className="rns-btn rns-btn-primary" onClick={onPrimaryAction}>
          {primaryActionLabel}
        </button>
        {secondaryActionLabel && onSecondaryAction && (
          <button type="button" className="rns-btn rns-btn-glass" onClick={onSecondaryAction}>
            {secondaryActionLabel}
          </button>
        )}
      </div>
    </div>
  );
};
