import React from 'react';
import { Heart, MapPin, Star } from 'lucide-react';
import { formatINR } from '../../data/mockData';
import type { LaundryShop, ServiceCategoryId } from '../../types/rinsely';
import { PriceDisplay, StatusBadge } from './GlassPrimitives';

interface ShopCardProps {
  shop: LaundryShop;
  isFavorite: boolean;
  onToggleFavorite: (shopId: string) => void;
  onSelect: (shop: LaundryShop) => void;
  compact?: boolean;
  selectedCategory?: ServiceCategoryId | 'all';
}

export const ShopCard: React.FC<ShopCardProps> = ({
  shop,
  isFavorite,
  onToggleFavorite,
  onSelect,
  compact = false,
  selectedCategory = 'all',
}) => {
  const matchingItems =
    selectedCategory !== 'all'
      ? shop.priceList.filter((item) => item.categoryId === selectedCategory)
      : [];
  const effectiveStartingPrice =
    matchingItems.length > 0
      ? Math.min(...matchingItems.map((item) => item.price))
      : shop.startingPrice;
  return (
    <div
      className="rns-card"
      onClick={() => onSelect(shop)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(shop);
        }
      }}
      style={{
        cursor: 'pointer',
        overflow: 'hidden',
        minWidth: compact ? 256 : undefined,
        maxWidth: compact ? 256 : undefined,
        transition: 'transform 0.24s var(--spring-ease), box-shadow 0.24s var(--spring-ease)',
      }}
    >
      <div
        className="rns-media-clip"
        style={{
          position: 'relative',
          minHeight: compact ? 140 : 172,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: compact ? 10 : 12,
          gap: 10,
        }}
      >
        <img
          src={shop.image}
          alt={shop.name}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            display: 'block',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(32,35,49,0.04) 40%, rgba(32,35,49,0.48) 100%)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {shop.verified && (
              <span
                className="rns-glass-strong"
                style={{
                  padding: '4px 9px',
                  borderRadius: 999,
                  fontSize: 10.5,
                  fontWeight: 700,
                  color: 'var(--accent-blue)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                Verified
              </span>
            )}
            {shop.expressAvailable && <StatusBadge variant="express" label="Express" />}
          </div>

          <button
            type="button"
            aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(shop.id);
            }}
            className="rns-glass-strong"
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <Heart
              size={15}
              fill={isFavorite ? '#DF3F58' : 'none'}
              color={isFavorite ? '#DF3F58' : '#202331'}
              strokeWidth={2.2}
            />
          </button>
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            color: '#fff',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600 }}>
            <MapPin size={13} />
            <span>{shop.distanceKm} km away</span>
          </div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              background: 'rgba(255,255,255,0.92)',
              color: 'var(--ink-graphite)',
              padding: '3px 8px',
              borderRadius: 99,
              fontSize: 11.5,
              fontWeight: 700,
            }}
          >
            <Star size={12} fill="#F59E0B" color="#F59E0B" />
            <span>{shop.rating.toFixed(1)}</span>
            <span style={{ color: 'var(--ink-muted)', fontWeight: 500 }}>({shop.reviewCount})</span>
          </div>
        </div>
      </div>

      <div style={{ padding: compact ? '14px 16px' : '16px 18px' }}>
        <h4 className="rns-type-card" style={{ marginBottom: 4 }}>
          {shop.name}
        </h4>
        <div className="rns-type-support" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: 'var(--ink-graphite)', fontWeight: 600 }}>
            {shop.rating.toFixed(1)} <Star size={12} fill="#F59E0B" color="#F59E0B" />
          </span>
          <span>·</span>
          <span>{shop.distanceKm} km away</span>
        </div>

        <p
          className="rns-type-label"
          style={{
            marginTop: 8,
            display: '-webkit-box',
            WebkitLineClamp: 1,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {shop.tagline}
        </p>

        {matchingItems.length > 0 && (
          <div
            style={{
              marginTop: 8,
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              padding: '7px 9px',
              borderRadius: 12,
              background: 'rgba(22, 184, 166, 0.08)',
              border: '1px solid rgba(22, 184, 166, 0.22)',
            }}
          >
            {matchingItems.slice(0, 2).map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  fontSize: 11.5,
                  color: '#172D3B',
                }}
              >
                <span
                  style={{
                    fontWeight: 600,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.name}
                </span>
                <span style={{ fontWeight: 700, color: '#125BCE', flexShrink: 0 }}>
                  {formatINR(item.price)}/{item.unit}
                </span>
              </div>
            ))}
          </div>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 12,
            paddingTop: 10,
            borderTop: '1px solid rgba(37, 37, 58, 0.06)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
            <span className="rns-type-label">From</span>
            <PriceDisplay amount={effectiveStartingPrice} size="sm" />
          </div>
          <span
            style={{
              fontSize: 12.5,
              fontWeight: 600,
              color: 'var(--ocean-blue)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            View shop
          </span>
        </div>
      </div>
    </div>
  );
};
