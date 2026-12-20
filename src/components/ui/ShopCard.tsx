import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin, ShieldCheck, Star } from 'lucide-react';
import { formatINR } from '../../data/mockData';
import type { LaundryShop, ServiceCategoryId } from '../../types/rinsely';
import { ElasticFavoriteButton } from './ElasticFavoriteButton';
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
  const [tilt, setTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const matchingItems =
    selectedCategory !== 'all'
      ? shop.priceList.filter((item) => item.categoryId === selectedCategory)
      : [];
  const effectiveStartingPrice =
    matchingItems.length > 0
      ? Math.min(...matchingItems.map((item) => item.price))
      : shop.startingPrice;
  return (
    <motion.div
      className="rns-card rns-shop-card"
      onClick={() => onSelect(shop)}
      role="button"
      tabIndex={0}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        const rect = e.currentTarget.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        setTilt({ x: dx * 3, y: dy * 3 });
      }}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      animate={{ x: tilt.x * 0.4, y: tilt.y * 0.4 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(shop);
        }
      }}
      style={{
        cursor: 'pointer',
        overflow: 'hidden',
        minWidth: compact ? 264 : undefined,
        maxWidth: compact ? 264 : undefined,
      }}
    >
      <div
        className="rns-media-clip"
        style={{
          position: 'relative',
          height: compact ? 152 : 188,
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
          loading="lazy"
          decoding="async"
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
            background: 'linear-gradient(180deg, rgba(23,45,59,0.06) 35%, rgba(23,45,59,0.52) 100%)',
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
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            {shop.verified && (
              <span className="rns-shop-badge-verified">
                <ShieldCheck size={11.5} strokeWidth={2.5} />
                Verified
              </span>
            )}
            {shop.expressAvailable && <StatusBadge variant="express" label="Express" />}
          </div>

          <ElasticFavoriteButton
            isFavorite={isFavorite}
            onToggle={() => onToggleFavorite(shop.id)}
          />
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
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 12,
              fontWeight: 600,
              textShadow: '0 1px 4px rgba(0,0,0,0.35)',
            }}
          >
            <MapPin size={13} />
            <span>{shop.distanceKm} km away</span>
          </div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              background: 'rgba(255,255,255,0.92)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              color: 'var(--ink-graphite)',
              padding: '3px 9px',
              borderRadius: 99,
              fontSize: 11.5,
              fontWeight: 700,
              boxShadow: '0 4px 12px rgba(23,45,59,0.16)',
            }}
          >
            <Star size={12} fill="#F59E0B" color="#F59E0B" />
            <span>{shop.rating.toFixed(1)}</span>
            <span style={{ color: 'var(--ink-muted)', fontWeight: 500 }}>({shop.reviewCount})</span>
          </div>
        </div>
      </div>

      <div style={{ padding: compact ? '14px 15px' : '16px 18px' }}>
        <h4 className="rns-type-card" style={{ marginBottom: 4, color: 'var(--ink-graphite)' }}>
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
          style={{
            marginTop: 7,
            fontSize: 13,
            lineHeight: 1.4,
            color: 'var(--ink-secondary)',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {shop.tagline}
        </p>

        {matchingItems.length > 0 && (
          <div
            style={{
              marginTop: 9,
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              padding: '7px 10px',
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
            paddingTop: 11,
            borderTop: '1px solid rgba(23, 45, 59, 0.07)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 5 }}>
            <span className="rns-type-label" style={{ fontSize: 12 }}>From</span>
            <PriceDisplay amount={effectiveStartingPrice} size="sm" />
          </div>
          <span
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: '#125BCE',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            View shop <ArrowRight size={14} strokeWidth={2.3} />
          </span>
        </div>
      </div>
    </motion.div>
  );
};
