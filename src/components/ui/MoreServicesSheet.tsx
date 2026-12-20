import React from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Footprints,
  Layers,
  LayoutGrid,
  Sparkles,
} from 'lucide-react';
import type { ServiceCategoryId } from '../../types/rinsely';
import { LiquidGlassBottomSheet } from './LiquidGlassBottomSheet';

export interface MoreServiceOption {
  id: ServiceCategoryId | 'all';
  label: string;
  description: string;
  icon: React.ReactNode;
  accent: string;
}

const MORE_SERVICE_OPTIONS: MoreServiceOption[] = [
  {
    id: 'shoe-care',
    label: 'Shoe Cleaning',
    description: 'Sneakers, suede & leather care',
    icon: <Footprints size={20} strokeWidth={2} />,
    accent: '#16B8A6',
  },
  {
    id: 'home-textiles',
    label: 'Home Textiles',
    description: 'Blankets, duvets & curtains',
    icon: <Layers size={20} strokeWidth={2} />,
    accent: '#2878F0',
  },
  {
    id: 'dry-clean',
    label: 'Premium Care',
    description: 'Suits, silks & delicate wear',
    icon: <Sparkles size={20} strokeWidth={2} />,
    accent: '#125BCE',
  },
  {
    id: 'all',
    label: 'Other Services',
    description: 'Browse every laundry service',
    icon: <LayoutGrid size={20} strokeWidth={2} />,
    accent: '#172D3B',
  },
];

interface MoreServicesSheetProps {
  open: boolean;
  onClose: () => void;
  selectedCategory: ServiceCategoryId | 'all';
  onSelectCategory: (catId: ServiceCategoryId | 'all') => void;
}

export const MoreServicesSheet: React.FC<MoreServicesSheetProps> = ({
  open,
  onClose,
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <LiquidGlassBottomSheet
      open={open}
      onClose={onClose}
      title="More services"
      subtitle="Choose a specialty care option"
    >
      <div className="rns-more-grid">
        {MORE_SERVICE_OPTIONS.map((option, index) => {
          const isSelected = selectedCategory === option.id;
          return (
            <motion.button
              key={option.id}
              type="button"
              onClick={() => {
                onSelectCategory(option.id);
                onClose();
              }}
              className={`rns-more-card ${isSelected ? 'is-selected' : ''}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: index * 0.04,
                duration: 0.24,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileTap={{ scale: 0.97 }}
            >
              <div
                className="rns-more-card-icon"
                style={{
                  background: isSelected
                    ? 'rgba(255,255,255,0.22)'
                    : `${option.accent}18`,
                  color: isSelected ? '#FFFFFF' : option.accent,
                }}
              >
                {option.icon}
              </div>

              <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                <div className="rns-more-card-title">{option.label}</div>
                <div className="rns-more-card-desc">{option.description}</div>
              </div>

              {isSelected && (
                <span className="rns-more-card-check" aria-hidden="true">
                  <Check size={13} strokeWidth={3} />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </LiquidGlassBottomSheet>
  );
};
