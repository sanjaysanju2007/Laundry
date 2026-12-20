import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LayoutGrid,
  Shirt,
  Sparkles,
  Wind,
  Zap,
} from 'lucide-react';
import type { ServiceCategoryId } from '../../types/rinsely';
import { MoreServicesSheet } from './MoreServicesSheet';

interface MainCategoryItem {
  id: ServiceCategoryId;
  label: string;
  icon: React.ReactNode;
}

const MAIN_CATEGORIES: MainCategoryItem[] = [
  { id: 'wash-fold', label: 'Wash & Fold', icon: <Sparkles size={16} strokeWidth={2.1} /> },
  { id: 'wash-iron', label: 'Wash & Iron', icon: <Shirt size={16} strokeWidth={2.1} /> },
  { id: 'dry-clean', label: 'Dry Cleaning', icon: <Wind size={16} strokeWidth={2.1} /> },
  { id: 'premium-iron', label: 'Ironing', icon: <Zap size={16} strokeWidth={2.1} /> },
];

const MORE_CATEGORY_IDS: ServiceCategoryId[] = ['shoe-care', 'home-textiles'];

interface ServiceCategorySelectorProps {
  selectedCategory: ServiceCategoryId | 'all';
  onSelectCategory: (categoryId: ServiceCategoryId | 'all') => void;
  layoutIdPrefix?: string;
}

export const ServiceCategorySelector: React.FC<ServiceCategorySelectorProps> = ({
  selectedCategory,
  onSelectCategory,
  layoutIdPrefix = 'cat-pill',
}) => {
  const [moreOpen, setMoreOpen] = useState(false);

  const isMoreActive = MORE_CATEGORY_IDS.includes(selectedCategory as ServiceCategoryId);
  const moreLabel =
    selectedCategory === 'shoe-care'
      ? 'Shoes'
      : selectedCategory === 'home-textiles'
        ? 'Textiles'
        : 'More';

  return (
    <>
      <div
        className="rns-cat-grid"
        role="tablist"
        aria-label="Service categories"
      >
        {MAIN_CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(isActive ? 'all' : cat.id)}
              className={`rns-cat-item ${isActive ? 'is-active' : ''}`}
            >
              {isActive && (
                <motion.span
                  layoutId={`${layoutIdPrefix}-active`}
                  className="rns-cat-active-bg"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <span className="rns-cat-content">
                <span className="rns-cat-icon" aria-hidden="true">
                  {cat.icon}
                </span>
                <span className="rns-cat-label">{cat.label}</span>
              </span>
            </button>
          );
        })}

        <button
          type="button"
          role="tab"
          aria-selected={isMoreActive}
          aria-haspopup="dialog"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen(true)}
          className={`rns-cat-item ${isMoreActive ? 'is-active' : ''}`}
        >
          {isMoreActive && (
            <motion.span
              layoutId={`${layoutIdPrefix}-active`}
              className="rns-cat-active-bg"
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            />
          )}
          <span className="rns-cat-content">
            <span className="rns-cat-icon" aria-hidden="true">
              <LayoutGrid size={16} strokeWidth={2.1} />
            </span>
            <span className="rns-cat-label">{moreLabel}</span>
          </span>
        </button>
      </div>

      <MoreServicesSheet
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        selectedCategory={selectedCategory}
        onSelectCategory={onSelectCategory}
      />
    </>
  );
};
