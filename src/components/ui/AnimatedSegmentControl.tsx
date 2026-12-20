import { motion } from 'framer-motion';
import { useUISound } from '../../hooks/useUISound';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface SegmentOption<T extends string> {
  id: T;
  label: string;
  count?: number;
}

interface AnimatedSegmentControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  ariaLabel?: string;
}

export function AnimatedSegmentControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel = 'Options',
}: AnimatedSegmentControlProps<T>) {
  const { play } = useUISound();
  const reducedMotion = useReducedMotion();

  return (
    <div
      className="rns-glass rns-segment-control"
      role="tablist"
      aria-label={ariaLabel}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
      }}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            className={`rns-segment-btn ${active ? 'is-active' : ''}`}
            onClick={() => {
              if (!active) {
                play('tap');
                onChange(opt.id);
              }
            }}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="rns-segment-pill"
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 420, damping: 32 }
                }
              />
            )}
            <span className="rns-segment-label">
              {opt.label}
              {typeof opt.count === 'number' ? ` (${opt.count})` : ''}
            </span>
          </button>
        );
      })}
    </div>
  );
}
