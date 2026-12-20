import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { List, Map as MapIcon, MapPin, SlidersHorizontal, Star } from 'lucide-react';
import { formatINR } from '../../data/mockData';
import type { LaundryShop, ServiceCategoryId } from '../../types/rinsely';
import { LiquidGlassSearch } from '../ui/LiquidGlassSearch';
import { ServiceCategorySelector } from '../ui/ServiceCategorySelector';
import { ShopCard } from '../ui/ShopCard';

interface ExploreScreenProps {
  shops: LaundryShop[];
  favorites: string[];
  onToggleFavorite: (shopId: string) => void;
  onSelectShop: (shop: LaundryShop) => void;
  initialQuery?: string;
  initialCategory?: ServiceCategoryId | 'all';
  onCategoryChange?: (catId: ServiceCategoryId | 'all') => void;
}

export const ExploreScreen: React.FC<ExploreScreenProps> = ({
  shops,
  favorites,
  onToggleFavorite,
  onSelectShop,
  initialQuery = '',
  initialCategory = 'all',
  onCategoryChange,
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategoryId | 'all'>(initialCategory);
  const [sortBy, setSortBy] = useState<'distance' | 'rating' | 'price'>('distance');
  const [mapSelectedShopId, setMapSelectedShopId] = useState<string>(shops[0]?.id ?? '');

  const handleCategoryChange = (catId: ServiceCategoryId | 'all') => {
    setSelectedCategory(catId);
    onCategoryChange?.(catId);
  };

  const filteredShops = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = shops.filter((shop) => {
      const matchesCategory =
        selectedCategory === 'all' || shop.services.includes(selectedCategory);
      const matchesQuery =
        !q ||
        shop.name.toLowerCase().includes(q) ||
        shop.tagline.toLowerCase().includes(q) ||
        shop.address.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'distance') return a.distanceKm - b.distanceKm;
      if (sortBy === 'rating') return b.rating - a.rating;
      return a.startingPrice - b.startingPrice;
    });
  }, [shops, query, selectedCategory, sortBy]);

  const mapSelectedShop =
    filteredShops.find((s) => s.id === mapSelectedShopId) ?? filteredShops[0] ?? null;

  const searchSuggestions = useMemo(
    () => [
      { id: 'sug-wf', label: 'Wash & Fold', sublabel: 'Everyday clothes', value: 'Wash', kind: 'service' as const },
      { id: 'sug-dc', label: 'Dry Cleaning', sublabel: 'Suits, silks & linen', value: 'dry', kind: 'service' as const },
      { id: 'sug-ir', label: 'Ironing', sublabel: 'Fast steam press', value: 'iron', kind: 'service' as const },
      ...shops.slice(0, 3).map((shop) => ({
        id: `sug-${shop.id}`,
        label: shop.name,
        sublabel: `${shop.distanceKm} km away · ${shop.rating.toFixed(1)} ★`,
        value: shop.name,
        kind: 'shop' as const,
      })),
    ],
    [shops]
  );

  return (
    <div className="rns-page-pad">
      {/* Header + List/Map Toggle */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <h1 className="rns-type-page">Fresh care, close by</h1>
          <p className="rns-type-support" style={{ marginTop: 4 }}>
            {filteredShops.length === 1
              ? '1 laundry shop near you'
              : `${filteredShops.length} laundry shops near you`}
          </p>
        </div>

        {/* Liquid Glass List / Map Switcher */}
        <div
          className="rns-glass"
          role="tablist"
          aria-label="View mode"
          style={{
            display: 'inline-flex',
            padding: 4,
            borderRadius: 99,
            gap: 2,
            flexShrink: 0,
            marginTop: 2,
          }}
        >
          {(
            [
              { id: 'list', label: 'List', icon: <List size={14} /> },
              { id: 'map', label: 'Map', icon: <MapIcon size={14} /> },
            ] as const
          ).map((mode) => {
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setViewMode(mode.id)}
                style={{
                  position: 'relative',
                  border: 'none',
                  borderRadius: 99,
                  padding: '8px 12px',
                  fontSize: 12,
                  fontWeight: active ? 700 : 600,
                  background: 'transparent',
                  color: active ? '#125BCE' : '#5F7584',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  cursor: 'pointer',
                  zIndex: 1,
                }}
              >
                {active && (
                  <motion.span
                    layoutId="explore-view-mode"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 99,
                      background: '#FFFFFF',
                      boxShadow: '0 4px 12px -2px rgba(23,45,59,0.12)',
                      zIndex: -1,
                    }}
                  />
                )}
                {mode.icon}
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-Width Liquid Glass Search */}
      <div style={{ marginBottom: 14 }}>
        <LiquidGlassSearch
          value={query}
          onChange={setQuery}
          placeholder="Search laundry shops or services"
          suggestions={searchSuggestions}
          onSelectSuggestion={(item) => {
            if (item.kind === 'shop') {
              const target = shops.find((s) => s.name === item.value);
              if (target) {
                onSelectShop(target);
                return;
              }
            }
            setQuery(item.value);
          }}
        />
      </div>

      {/* 4 Main Categories + More (Zero Clipping) */}
      <div style={{ marginBottom: 14 }}>
        <ServiceCategorySelector
          selectedCategory={selectedCategory}
          onSelectCategory={handleCategoryChange}
          layoutIdPrefix="explore-cat"
        />
      </div>

      {/* Sort Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 14,
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 12.5,
            fontWeight: 500,
            color: '#5F7584',
          }}
        >
          <SlidersHorizontal size={13} />
          <span>Sort by</span>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(
            [
              { id: 'distance', label: 'Distance' },
              { id: 'rating', label: 'Top Rated' },
              { id: 'price', label: 'Price' },
            ] as const
          ).map((s) => {
            const active = sortBy === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSortBy(s.id)}
                style={{
                  border: active ? '1px solid rgba(40,120,240,0.28)' : '1px solid transparent',
                  borderRadius: 99,
                  padding: '6px 12px',
                  fontSize: 12,
                  fontWeight: active ? 700 : 600,
                  cursor: 'pointer',
                  background: active ? 'rgba(40,120,240,0.12)' : 'transparent',
                  color: active ? '#125BCE' : '#5F7584',
                  transition: 'all 0.18s ease',
                }}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* List or Map View */}
      {viewMode === 'list' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filteredShops.length === 0 ? (
            <div className="rns-card" style={{ padding: 28, textAlign: 'center' }}>
              <p style={{ fontSize: 15.5, fontWeight: 700, color: '#172D3B' }}>
                No laundry shops found
              </p>
              <p style={{ fontSize: 13, color: '#5F7584', marginTop: 6 }}>
                Try another search or choose a different service.
              </p>
              <button
                type="button"
                className="rns-btn rns-btn-glass"
                style={{ marginTop: 14, minHeight: 40, fontSize: 13 }}
                onClick={() => {
                  setQuery('');
                  handleCategoryChange('all');
                }}
              >
                Show all shops
              </button>
            </div>
          ) : (
            filteredShops.map((shop, index) => (
              <motion.div
                key={shop.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: Math.min(index * 0.045, 0.2),
                  duration: 0.26,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <ShopCard
                  shop={shop}
                  isFavorite={favorites.includes(shop.id)}
                  onToggleFavorite={onToggleFavorite}
                  onSelect={onSelectShop}
                  selectedCategory={selectedCategory}
                />
              </motion.div>
            ))
          )}
        </div>
      ) : (
        /* Interactive Neighborhood Map View */
        <div>
          <div
            className="rns-card"
            style={{
              position: 'relative',
              height: 360,
              overflow: 'hidden',
              background:
                'radial-gradient(circle at 50% 45%, rgba(40,120,240,0.12) 0%, rgba(230,239,239,0.82) 100%)',
              marginBottom: 14,
            }}
          >
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 400 360"
              preserveAspectRatio="none"
              style={{ position: 'absolute', inset: 0, opacity: 0.65 }}
            >
              <path d="M0 90 Q 180 75 400 110" stroke="#FFFFFF" strokeWidth="8" fill="none" />
              <path d="M0 210 Q 220 230 400 185" stroke="#FFFFFF" strokeWidth="6" fill="none" />
              <path d="M115 0 Q 130 180 95 360" stroke="#FFFFFF" strokeWidth="7" fill="none" />
              <path d="M275 0 Q 250 180 295 360" stroke="#FFFFFF" strokeWidth="9" fill="none" />
              <circle cx="200" cy="180" r="90" stroke="rgba(40,120,240,0.20)" strokeDasharray="5 5" fill="none" />
            </svg>

            {/* User Location Pulse */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                pointerEvents: 'none',
              }}
            >
              <div
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  background: '#125BCE',
                  border: '3px solid #fff',
                  boxShadow: '0 0 0 8px rgba(40,120,240,0.18)',
                }}
              />
              <span
                style={{
                  marginTop: 4,
                  fontSize: 10.5,
                  fontWeight: 700,
                  color: '#172D3B',
                  background: 'rgba(255,255,255,0.9)',
                  padding: '2px 8px',
                  borderRadius: 99,
                }}
              >
                You
              </span>
            </div>

            {filteredShops.map((shop) => {
              const selected = mapSelectedShop?.id === shop.id;
              return (
                <button
                  key={shop.id}
                  type="button"
                  onClick={() => setMapSelectedShopId(shop.id)}
                  style={{
                    position: 'absolute',
                    left: `${shop.mapPos.x}%`,
                    top: `${shop.mapPos.y}%`,
                    transform: `translate(-50%, -50%) scale(${selected ? 1.08 : 1})`,
                    border: selected ? '1.5px solid #125BCE' : '1px solid rgba(255,255,255,0.95)',
                    background: selected
                      ? 'linear-gradient(135deg, #125BCE 0%, #2878F0 100%)'
                      : 'rgba(255,255,255,0.94)',
                    color: selected ? '#fff' : '#172D3B',
                    borderRadius: 99,
                    padding: '6px 11px',
                    fontSize: 12,
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    cursor: 'pointer',
                    boxShadow: 'var(--shadow-float)',
                    transition: 'all 0.22s var(--spring-bounce)',
                  }}
                >
                  <MapPin size={12} />
                  <span>{formatINR(shop.startingPrice)}</span>
                </button>
              );
            })}

            <div
              className="rns-glass-strong"
              style={{
                position: 'absolute',
                top: 12,
                left: 12,
                padding: '5px 10px',
                borderRadius: 99,
                fontSize: 11,
                fontWeight: 600,
                color: '#3E5463',
              }}
            >
              Nearby map preview
            </div>
          </div>

          {mapSelectedShop && (
            <div
              className="rns-card"
              onClick={() => onSelectShop(mapSelectedShop)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectShop(mapSelectedShop);
                }
              }}
              style={{
                padding: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                cursor: 'pointer',
              }}
            >
              <img
                src={mapSelectedShop.image}
                alt={mapSelectedShop.name}
                loading="lazy"
                style={{ width: 72, height: 72, borderRadius: 16, objectFit: 'cover', flexShrink: 0 }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <h4 style={{ fontSize: 15, fontWeight: 700, color: '#172D3B' }}>
                    {mapSelectedShop.name}
                  </h4>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12, fontWeight: 700 }}>
                    <Star size={12} fill="#F59E0B" color="#F59E0B" /> {mapSelectedShop.rating}
                  </span>
                </div>
                <p style={{ fontSize: 12, color: '#5F7584', marginTop: 2 }}>
                  {mapSelectedShop.distanceKm} km away · {mapSelectedShop.turnaround}
                </p>
                <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: '#125BCE' }}>
                    From {formatINR(mapSelectedShop.startingPrice)}
                  </span>
                  <span className="rns-btn rns-btn-primary" style={{ minHeight: 36, padding: '0 14px', fontSize: 12.5 }}>
                    View shop
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
