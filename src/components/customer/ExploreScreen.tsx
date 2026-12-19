import React, { useMemo, useState } from 'react';
import { List, Map as MapIcon, MapPin, Search, SlidersHorizontal, Star } from 'lucide-react';
import { SERVICE_CATEGORIES, formatINR } from '../../data/mockData';
import type { LaundryShop, ServiceCategoryId } from '../../types/rinsely';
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

  const handleCategoryChange = (catId: ServiceCategoryId | 'all') => {
    setSelectedCategory(catId);
    onCategoryChange?.(catId);
  };
  const [sortBy, setSortBy] = useState<'distance' | 'rating' | 'price'>('distance');
  const [mapSelectedShopId, setMapSelectedShopId] = useState<string>(shops[0]?.id ?? '');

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

  return (
    <div className="rns-page-pad rns-animate-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div>
          <h1 className="rns-type-page">Fresh care, close by</h1>
          <p className="rns-type-support" style={{ marginTop: 3 }}>
            {filteredShops.length} trusted ateliers near Indiranagar
          </p>
        </div>

        {/* List / Map Toggle */}
        <div
          className="rns-glass"
          style={{
            display: 'inline-flex',
            padding: 4,
            borderRadius: 99,
            gap: 2,
          }}
        >
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className="rns-btn"
            style={{
              padding: '7px 12px',
              borderRadius: 99,
              fontSize: 12,
              background: viewMode === 'list' ? '#FFFFFF' : 'transparent',
              color: viewMode === 'list' ? 'var(--accent-blue)' : 'var(--ink-muted)',
              boxShadow: viewMode === 'list' ? 'var(--shadow-soft)' : 'none',
            }}
          >
            <List size={14} /> List
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className="rns-btn"
            style={{
              padding: '7px 12px',
              borderRadius: 99,
              fontSize: 12,
              background: viewMode === 'map' ? '#FFFFFF' : 'transparent',
              color: viewMode === 'map' ? 'var(--accent-blue)' : 'var(--ink-muted)',
              boxShadow: viewMode === 'map' ? 'var(--shadow-soft)' : 'none',
            }}
          >
            <MapIcon size={14} /> Map
          </button>
        </div>
      </div>

      {/* Glass Search Input */}
      <div style={{ position: 'relative', marginBottom: 12 }}>
        <Search
          size={17}
          color="#125BCE"
          style={{ position: 'absolute', left: 15, top: '50%', transform: 'translateY(-50%)' }}
        />
        <input
          className="rns-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search shop name, neighborhood, or service…"
          style={{ paddingLeft: 42, borderRadius: 20 }}
        />
      </div>

      {/* Service Category Filter Pills */}
      <div className="rns-hscroll" style={{ marginBottom: 12 }}>
        <button
          type="button"
          onClick={() => handleCategoryChange('all')}
          className="rns-btn"
          style={{
            padding: '8px 14px',
            borderRadius: 99,
            fontSize: 12,
            whiteSpace: 'nowrap',
            background: selectedCategory === 'all' ? 'var(--accent-blue)' : 'rgba(255,255,255,0.85)',
            color: selectedCategory === 'all' ? '#fff' : 'var(--ink-secondary)',
            border: '1px solid rgba(32,35,49,0.08)',
          }}
        >
          All Services
        </button>
        {SERVICE_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className="rns-btn"
              style={{
                padding: '8px 14px',
                borderRadius: 99,
                fontSize: 12,
                whiteSpace: 'nowrap',
                background: active ? 'var(--accent-blue)' : 'rgba(255,255,255,0.85)',
                color: active ? '#fff' : 'var(--ink-secondary)',
                border: '1px solid rgba(32,35,49,0.08)',
              }}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Sort Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
          gap: 8,
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ink-muted)' }}>
          <SlidersHorizontal size={13} />
          <span>Sort by:</span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {(
            [
              { id: 'distance', label: 'Distance' },
              { id: 'rating', label: 'Top Rated' },
              { id: 'price', label: 'Price' },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSortBy(s.id)}
              style={{
                border: 'none',
                borderRadius: 99,
                padding: '5px 11px',
                fontSize: 11.5,
                fontWeight: 600,
                cursor: 'pointer',
                background: sortBy === s.id ? 'var(--accent-blue-soft)' : 'transparent',
                color: sortBy === s.id ? 'var(--accent-blue)' : 'var(--ink-muted)',
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'list' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filteredShops.length === 0 ? (
            <div className="rns-card" style={{ padding: 28, textAlign: 'center' }}>
              <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink-graphite)' }}>
                No matching ateliers found
              </p>
              <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 4 }}>
                Try clearing your search or switching service filters.
              </p>
            </div>
          ) : (
            filteredShops.map((shop) => (
              <ShopCard
                key={shop.id}
                shop={shop}
                isFavorite={favorites.includes(shop.id)}
                onToggleFavorite={onToggleFavorite}
                onSelect={onSelectShop}
              />
            ))
          )}
        </div>
      ) : (
        /* Interactive Stylized Map View */
        <div>
          <div
            className="rns-card"
            style={{
              position: 'relative',
              height: 360,
              overflow: 'hidden',
              background:
                'radial-gradient(circle at 50% 45%, rgba(85,119,255,0.12) 0%, rgba(233,236,243,0.75) 100%)',
              marginBottom: 14,
            }}
          >
            {/* Subtle Architectural Street Grid SVG */}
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
              <circle cx="200" cy="180" r="90" stroke="rgba(85,119,255,0.18)" strokeDasharray="5 5" fill="none" />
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
                  fontSize: 10,
                  fontWeight: 700,
                  color: 'var(--ink-graphite)',
                  background: 'rgba(255,255,255,0.88)',
                  padding: '2px 7px',
                  borderRadius: 99,
                }}
              >
                You
              </span>
            </div>

            {/* Shop Map Pins */}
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
                    color: selected ? '#fff' : 'var(--ink-graphite)',
                    borderRadius: 99,
                    padding: '6px 11px',
                    fontSize: 11.5,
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
                fontSize: 10.5,
                fontWeight: 600,
                color: 'var(--ink-secondary)',
              }}
            >
              Simulated Neighborhood Map (Demo)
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
                style={{ width: 72, height: 72, borderRadius: 16, objectFit: 'cover', flexShrink: 0 }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ fontSize: 15, fontWeight: 700 }}>{mapSelectedShop.name}</h4>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12, fontWeight: 700 }}>
                    <Star size={12} fill="#F59E0B" color="#F59E0B" /> {mapSelectedShop.rating}
                  </span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
                  {mapSelectedShop.distanceKm} km • {mapSelectedShop.turnaround}
                </p>
                <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-blue)' }}>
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
