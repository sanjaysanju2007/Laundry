import React, { useState } from 'react';
import {
  ChevronLeft,
  Clock,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { SERVICE_CATEGORIES, formatINR } from '../../data/mockData';
import type { LaundryShop, ServiceCategoryId } from '../../types/rinsely';
import { PriceDisplay, StatusBadge } from '../ui/GlassPrimitives';

interface ShopDetailsSheetProps {
  shop: LaundryShop;
  isFavorite: boolean;
  onToggleFavorite: (shopId: string) => void;
  onClose: () => void;
  onBookNow: (shop: LaundryShop, preselectedCategory?: ServiceCategoryId) => void;
  initialCategory?: ServiceCategoryId | 'all';
}

export const ShopDetailsSheet: React.FC<ShopDetailsSheetProps> = ({
  shop,
  isFavorite,
  onToggleFavorite,
  onClose,
  onBookNow,
  initialCategory = 'all',
}) => {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedCat, setSelectedCat] = useState<ServiceCategoryId | 'all'>(
    initialCategory !== 'all' && shop.services.includes(initialCategory) ? initialCategory : 'all'
  );

  const filteredPrices =
    selectedCat === 'all'
      ? shop.priceList
      : shop.priceList.filter((item) => item.categoryId === selectedCat);

  return (
    <div
      className="rns-sheet-backdrop is-fullscreen-sheet"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="rns-sheet-modal rns-animate-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rns-scroll-area" style={{ paddingBottom: 24 }}>
          {/* Large Image Gallery */}
          <div className="rns-shop-hero">
            <img
              src={shop.gallery[activeImageIdx] ?? shop.image}
              alt={shop.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', display: 'block' }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(32,35,49,0.28) 0%, transparent 45%, rgba(32,35,49,0.52) 100%)',
                pointerEvents: 'none',
              }}
            />

            {/* Top Floating Controls */}
            <div
              style={{
                position: 'absolute',
                top: 'max(16px, env(safe-area-inset-top))',
                left: 16,
                right: 16,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <button
                type="button"
                onClick={onClose}
                className="rns-glass-strong rns-btn rns-btn-icon"
                aria-label="Back"
              >
                <ChevronLeft size={20} color="#202331" />
              </button>
              <button
                type="button"
                onClick={() => onToggleFavorite(shop.id)}
                className="rns-glass-strong rns-btn rns-btn-icon"
                aria-label="Toggle favorite"
              >
                <Heart
                  size={18}
                  fill={isFavorite ? '#DF3F58' : 'none'}
                  color={isFavorite ? '#DF3F58' : '#202331'}
                />
              </button>
            </div>

            {/* Gallery Thumbnails */}
            {shop.gallery.length > 1 && (
              <div
                style={{
                  position: 'absolute',
                  bottom: 14,
                  right: 16,
                  display: 'flex',
                  gap: 6,
                }}
              >
                {shop.gallery.map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      padding: 0,
                      overflow: 'hidden',
                      border:
                        activeImageIdx === idx
                          ? '2px solid #FFFFFF'
                          : '1px solid rgba(255,255,255,0.5)',
                      cursor: 'pointer',
                      boxShadow: 'var(--shadow-soft)',
                    }}
                  >
                    <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div style={{ padding: '18px 18px 24px' }}>
            {/* Header Info */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
              {shop.verified && <StatusBadge variant="verified" label="Verified Partner" />}
              {shop.ecoCertified && <StatusBadge variant="eco" label="Eco-Solvent Certified" />}
              {shop.expressAvailable && <StatusBadge variant="express" label="12-hr Express" />}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <h1 style={{ fontSize: 23, fontWeight: 800, color: 'var(--ink-graphite)' }}>{shop.name}</h1>
                <p style={{ fontSize: 13, color: 'var(--ink-secondary)', marginTop: 3 }}>{shop.tagline}</p>
              </div>
              <div
                className="rns-card"
                style={{
                  padding: '6px 10px',
                  borderRadius: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  flexShrink: 0,
                }}
              >
                <Star size={14} fill="#F59E0B" color="#F59E0B" />
                <span style={{ fontWeight: 800, fontSize: 14 }}>{shop.rating}</span>
                <span style={{ fontSize: 11, color: 'var(--ink-muted)' }}>({shop.reviewCount})</span>
              </div>
            </div>

            {/* Info Bento Pills */}
            <div className="rns-bento-2" style={{ marginTop: 16 }}>
              <div className="rns-card" style={{ padding: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--ink-muted)' }}>
                  <MapPin size={13} color="#125BCE" /> Location
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-graphite)', marginTop: 4 }}>
                  {shop.distanceKm} km away
                </div>
                <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 2 }}>{shop.address}</div>
              </div>

              <div className="rns-card" style={{ padding: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--ink-muted)' }}>
                  <Clock size={13} color="#125BCE" /> Turnaround &amp; Hours
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-graphite)', marginTop: 4 }}>
                  {shop.turnaround}
                </div>
                <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 2 }}>{shop.openHours}</div>
              </div>
            </div>

            {/* Delivery Banner */}
            <div
              className="rns-glass"
              style={{
                marginTop: 12,
                padding: '11px 14px',
                borderRadius: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <Truck size={18} color="#16A36E" />
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-graphite)' }}>
                    Free Doorstep Pickup &amp; Delivery
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                    On orders above ₹299 • Garment bag included
                  </div>
                </div>
              </div>
              <ShieldCheck size={17} color="#125BCE" />
            </div>

            {/* Service Categories & Price List */}
            <div style={{ marginTop: 22 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>Price List</h3>
              <div className="rns-hscroll" style={{ marginBottom: 12 }}>
                <button
                  type="button"
                  onClick={() => setSelectedCat('all')}
                  className="rns-btn"
                  style={{
                    padding: '7px 13px',
                    borderRadius: 99,
                    fontSize: 12,
                    background: selectedCat === 'all' ? 'var(--accent-blue)' : '#FFFFFF',
                    color: selectedCat === 'all' ? '#fff' : 'var(--ink-secondary)',
                    border: '1px solid rgba(32,35,49,0.08)',
                  }}
                >
                  All
                </button>
                {shop.services.map((catId) => {
                  const cat = SERVICE_CATEGORIES.find((c) => c.id === catId);
                  if (!cat) return null;
                  const active = selectedCat === catId;
                  return (
                    <button
                      key={catId}
                      type="button"
                      onClick={() => setSelectedCat(catId)}
                      className="rns-btn"
                      style={{
                        padding: '7px 13px',
                        borderRadius: 99,
                        fontSize: 12,
                        whiteSpace: 'nowrap',
                        background: active ? 'var(--accent-blue)' : '#FFFFFF',
                        color: active ? '#fff' : 'var(--ink-secondary)',
                        border: '1px solid rgba(32,35,49,0.08)',
                      }}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filteredPrices.map((item) => (
                  <div
                    key={item.id}
                    className="rns-card"
                    style={{
                      padding: '12px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink-graphite)' }}>
                          {item.name}
                        </span>
                        {item.popular && (
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              color: 'var(--accent-blue)',
                              background: 'var(--accent-blue-soft)',
                              padding: '2px 7px',
                              borderRadius: 99,
                            }}
                          >
                            Popular
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                        Per {item.unit}
                      </div>
                    </div>
                    <PriceDisplay amount={item.price} unit={item.unit} size="md" />
                  </div>
                ))}
              </div>
            </div>

            {/* Customer Reviews */}
            <div style={{ marginTop: 22 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>Customer Reviews</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {shop.reviews.map((rev) => (
                  <div key={rev.id} className="rns-card" style={{ padding: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13.5, fontWeight: 700 }}>{rev.author}</span>
                      <span style={{ fontSize: 11, color: 'var(--ink-muted)' }}>{rev.date}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, fontSize: 12, fontWeight: 700 }}>
                        <Star size={12} fill="#F59E0B" color="#F59E0B" /> {rev.rating}.0
                      </span>
                      <span
                        style={{
                          fontSize: 10.5,
                          fontWeight: 600,
                          color: 'var(--accent-blue)',
                          background: 'var(--accent-blue-soft)',
                          padding: '2px 8px',
                          borderRadius: 99,
                        }}
                      >
                        {rev.serviceTag}
                      </span>
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 7, lineHeight: 1.48 }}>
                      “{rev.comment}”
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Docked Liquid Glass Book Now Bar */}
        <div className="rns-sheet-footer">
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 26,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
            className="rns-glass-strong"
          >
            <div>
              <div style={{ fontSize: 11, color: 'var(--ink-muted)', fontWeight: 500 }}>Starting from</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--ink-graphite)' }}>
                {formatINR(shop.startingPrice)}
              </div>
            </div>
            <button
              type="button"
              className="rns-btn rns-btn-primary"
              style={{ padding: '0 22px', fontSize: 14.5 }}
              onClick={() =>
                onBookNow(shop, selectedCat === 'all' ? shop.services[0] : selectedCat)
              }
            >
              <Sparkles size={16} /> Book a pickup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
