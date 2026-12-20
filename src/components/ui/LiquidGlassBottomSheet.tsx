import React, { useId } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { OverlayPortal } from '../../context/OverlayContext';
import { useOverlayRegistration } from '../../context/overlayHooks';

export interface LiquidGlassBottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  maxHeight?: string;
}

export const LiquidGlassBottomSheet: React.FC<LiquidGlassBottomSheetProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxHeight = '88%',
}) => {
  const sheetId = useId();
  const { zIndex } = useOverlayRegistration(`bottom-sheet-${sheetId}`, open, onClose, {
    hideBottomNav: true,
    hideBookingBar: true,
  });

  return (
    <OverlayPortal>
      <AnimatePresence>
        {open && (
          <motion.div
            className="rns-sheet-backdrop"
            style={{ zIndex }}
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label={title ?? 'Bottom sheet'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              className="rns-sheet-panel rns-lg-sheet-panel"
              style={{ maxHeight }}
              onClick={(e) => e.stopPropagation()}
              initial={{ y: '100%', opacity: 0.85 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0.85 }}
              transition={{
                type: 'spring',
                stiffness: 340,
                damping: 32,
                mass: 0.9,
              }}
            >
              <div className="rns-sheet-handle" aria-hidden="true" />
              {(title || subtitle) && (
                <div className="rns-lg-sheet-header">
                  <div style={{ minWidth: 0 }}>
                    {title && <h3 className="rns-lg-sheet-title">{title}</h3>}
                    {subtitle && <p className="rns-lg-sheet-subtitle">{subtitle}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="rns-lg-close-btn"
                  >
                    <X size={16} strokeWidth={2.3} />
                  </button>
                </div>
              )}
              <div className="rns-lg-sheet-body">{children}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </OverlayPortal>
  );
};
