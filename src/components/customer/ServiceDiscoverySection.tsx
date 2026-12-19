import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Check, RotateCcw } from 'lucide-react';
import { SERVICE_CATEGORIES, formatINR } from '../../data/mockData';
import type { LaundryShop, ServiceCategoryId } from '../../types/rinsely';

interface ServiceDiscoverySectionProps {
  shops: LaundryShop[];
  selectedCategory: ServiceCategoryId | 'all';
  onSelectCategory: (categoryId: ServiceCategoryId | 'all') => void;
  layout?: 'mobile' | 'desktop';
  reducedMotion?: boolean;
}

interface ActualCategoryPrice {
  price: number;
  unit: string;
}

export const ServiceDiscoverySection: React.FC<ServiceDiscoverySectionProps> = ({
  shops,
  selectedCategory,
  onSelectCategory,
  layout = 'mobile',
  reducedMotion = false,
}) => {
  // Derive real starting prices solely from active shop price lists
  const actualPricingMap = useMemo(() => {
    const map = new Map<ServiceCategoryId, ActualCategoryPrice>();
    for (const shop of shops) {
      for (const item of shop.priceList) {
        const existing = map.get(item.categoryId);
        if (!existing || item.price < existing.price) {
          map.set(item.categoryId, { price: item.price, unit: item.unit });
        }
      }
    }
    return map;
  }, [shops]);

  const handleToggle = (categoryId: ServiceCategoryId) => {
    onSelectCategory(selectedCategory === categoryId ? 'all' : categoryId);
  };

  return (
    <section
      aria-label="What needs a refresh?"
      className={layout === 'desktop' ? 'rns-svc-section-desktop' : 'rns-svc-section-mobile'}
    >
      {/* Section Header */}
      <div className="rns-svc-header">
        <div>
          <h2 className="rns-type-section" style={{ color: '#172D3B' }}>
            What needs a refresh?
          </h2>
          <p className="rns-type-support" style={{ marginTop: 3, color: '#3E5463' }}>
            Choose your laundry treatment.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          {selectedCategory !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className="rns-svc-reset-btn"
            >
              <RotateCcw size={12} />
              <span>All Services</span>
            </button>
          )}
          {layout === 'desktop' && (
            <span className="rns-type-support" style={{ color: '#5F7584', fontWeight: 600 }}>
              {SERVICE_CATEGORIES.length} services
            </span>
          )}
        </div>
      </div>

      {/* Category Tiles: Compact Horizontal Row (Desktop) / Swipeable Carousel (Mobile) */}
      <div
        className={layout === 'desktop' ? 'rns-svc-grid-desktop' : 'rns-svc-track-mobile'}
        role="listbox"
        aria-label="Laundry service categories"
      >
        {SERVICE_CATEGORIES.map((service) => {
          const isSelected = selectedCategory === service.id;
          const actualPrice = actualPricingMap.get(service.id);

          return (
            <motion.button
              key={service.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              whileTap={reducedMotion ? undefined : { scale: 0.96 }}
              whileHover={layout === 'desktop' && !reducedMotion ? { y: -3 } : undefined}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => handleToggle(service.id)}
              className={`rns-svc-tile ${layout === 'desktop' ? 'is-desktop' : 'is-mobile'} ${
                isSelected ? 'is-selected' : ''
              }`}
            >
              {/* Photographic Tile */}
              <div className="rns-svc-photo-wrap">
                <img
                  src={service.image}
                  alt={service.name}
                  className="rns-svc-photo"
                  loading="lazy"
                />
                <div className="rns-svc-photo-sheen" />

                {service.badge && (
                  <span
                    className={`rns-svc-badge ${
                      service.badge === 'Popular'
                        ? 'is-popular'
                        : service.badge === 'Express'
                          ? 'is-express'
                          : 'is-eco'
                    }`}
                  >
                    {service.badge}
                  </span>
                )}

                {isSelected && (
                  <span className="rns-svc-selected-check" aria-hidden="true">
                    <Check size={12} strokeWidth={3} color="#FFFFFF" />
                  </span>
                )}
              </div>

              {/* Service Name & Actual Starting Price Beneath Image */}
              <div className="rns-svc-meta">
                <span className="rns-svc-name">{service.name}</span>
                {actualPrice && (
                  <span className="rns-svc-price">
                    From {formatINR(actualPrice.price)}/{actualPrice.unit}
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};
