import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronLeft,
  ChevronUp,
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
import { OverlayPortal } from '../../context/OverlayContext';
import { useOverlayContext, useOverlayRegistration } from '../../context/overlayHooks';
import { StatusBadge } from '../ui/GlassPrimitives';

interface ShopDetailsSheetProps {
  shop: LaundryShop;
  isFavorite: boolean;
  onToggleFavorite: (shopId: string) => void;
  onClose: () => void;
  onBookNow: (shop: LaundryShop, preselectedCategory?: ServiceCategoryId) => void;
  initialCategory?: ServiceCategoryId | 'all';
}

const PRIMARY_CATEGORY_ORDER: { id: ServiceCategoryId; label: string }[] = [
  { id: 'wash-fold', label: 'Wash & Fold' },
  { id: 'wash-iron', label: 'Wash & Iron' },
  { id: 'dry-clean', label: 'Dry Cleaning' },
  { id: 'premium-iron', label: 'Ironing' },
];

const EXTRA_CATEGORY_ORDER: { id: ServiceCategoryId; label: string }[] = [
  { id: 'shoe-care', label: 'Shoe Care' },
  { id: 'home-textiles', label: 'Home Textiles' },
];

const INITIAL_VISIBLE_PRICE_COUNT = 4;

function formatUnitMeta(rawUnit: string): { label: string; suffix: string } {
  const normalized = rawUnit.trim().toLowerCase().replace(/^per\s+/i, '');
  switch (normalized) {
    case 'kg':
      return { label: 'Per kg', suffix: 'kg' };
    case 'pc':
    case 'piece':
    case 'item':
      return { label: 'Per item', suffix: 'item' };
    case 'pair':
      return { label: 'Per pair', suffix: 'pair' };
    case 'set':
      return { label: 'Per set', suffix: 'set' };
    case 'load':
      return { label: 'Per load', suffix: 'load' };
    default:
      return { label: `Per ${normalized || 'item'}`, suffix: normalized || 'item' };
  }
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
  const [moreExpanded, setMoreExpanded] = useState(
    initialCategory === 'shoe-care' || initialCategory === 'home-textiles'
  );
  const [showAllPrices, setShowAllPrices] = useState(false);

  const { zIndex } = useOverlayRegistration('shop-details-sheet', true, onClose, {
    hideBottomNav: true,
    hideBookingBar: false,
  });
  const { shouldHideBookingBar } = useOverlayContext();

  // Four primary categories available at this shop
  const primaryCategories = useMemo(
    () => PRIMARY_CATEGORY_ORDER.filter((c) => shop.services.includes(c.id)),
    [shop.services]
  );

  // Additional categories ("More") available at this shop
  const extraCategories = useMemo(
    () => EXTRA_CATEGORY_ORDER.filter((c) => shop.services.includes(c.id)),
    [shop.services]
  );

  const hasExtraCategories = extraCategories.length > 0;
  const isExtraSelected = extraCategories.some((c) => c.id === selectedCat);

  const filteredPrices = useMemo(() => {
    if (selectedCat === 'all') return shop.priceList;
    return shop.priceList.filter((item) => item.categoryId === selectedCat);
  }, [shop.priceList, selectedCat]);

  const visiblePrices = showAllPrices
    ? filteredPrices
    : filteredPrices.slice(0, INITIAL_VISIBLE_PRICE_COUNT);
  const hiddenPriceCount = Math.max(0, filteredPrices.length - visiblePrices.length);

  // Compute contextual starting price from actual shop pricing data
  const activeStartingPrice = useMemo(() => {
    const validPrices = filteredPrices
      .map((i) => i.price)
      .filter((p) => typeof p === 'number' && p > 0);
    if (validPrices.length > 0) return Math.min(...validPrices);
    if (selectedCat === 'all' && typeof shop.startingPrice === 'number' && shop.startingPrice > 0) {
      return shop.startingPrice;
    }
    return null;
  }, [filteredPrices, selectedCat, shop.startingPrice]);

  const selectedCategoryLabel =
    selectedCat === 'all'
      ? null
      : SERVICE_CATEGORIES.find((c) => c.id === selectedCat)?.name ?? null;

  const handleSelectCat = (nextCat: ServiceCategoryId | 'all') => {
    setSelectedCat(nextCat);
    setShowAllPrices(false);
  };

  return (
    <OverlayPortal>
      <div
        className="rns-sheet-backdrop is-fullscreen-sheet"
        style={{ zIndex }}
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label={shop.name}
      >
        <div
          className="rns-sheet-modal rns-animate-in"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="rns-scroll-area" style={{ paddingBottom: 36 }}>
            {/* Large Image Gallery */}
            <div className="rns-shop-hero">
              <img
                src={shop.gallery[activeImageIdx] ?? shop.image}
                alt={shop.name}
                style={{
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
                  background:
                    'linear-gradient(180deg, rgba(23,45,59,0.28) 0%, transparent 45%, rgba(23,45,59,0.52) 100%)',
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
                  <ChevronLeft size={20} color="#172D3B" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(shop.id)}
                  className="rns-glass-strong rns-btn rns-btn-icon"
                  aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
                >
                  <Heart
                    size={18}
                    fill={isFavorite ? '#DF3F58' : 'none'}
                    color={isFavorite ? '#DF3F58' : '#172D3B'}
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
                      aria-label={`View photo ${idx + 1}`}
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

            <div style={{ padding: '18px 18px 30px' }}>
              {/* Verification Badges */}
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                {shop.verified && <StatusBadge variant="verified" label="Verified Partner" />}
                {shop.ecoCertified && <StatusBadge variant="eco" label="Eco-Solvent Certified" />}
                {shop.expressAvailable && <StatusBadge variant="express" label="12-hr Express" />}
              </div>

              {/* Name, Description & Rating */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ minWidth: 0 }}>
                  <h1 style={{ fontSize: 23, fontWeight: 800, color: 'var(--ink-graphite)' }}>
                    {shop.name}
                  </h1>
                  <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', marginTop: 4, lineHeight: 1.4 }}>
                    {shop.tagline}
                  </p>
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

              {/* Location & Turnaround Bento */}
              <div className="rns-bento-2" style={{ marginTop: 16 }}>
                <div className="rns-card" style={{ padding: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--ink-muted)' }}>
                    <MapPin size={13} color="#125BCE" /> Location
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-graphite)', marginTop: 4 }}>
                    {shop.distanceKm} km away
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 2, lineHeight: 1.35 }}>
                    {shop.address}
                  </div>
                </div>

                <div className="rns-card" style={{ padding: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--ink-muted)' }}>
                    <Clock size={13} color="#125BCE" /> Turnaround &amp; Hours
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-graphite)', marginTop: 4 }}>
                    {shop.turnaround}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 2, lineHeight: 1.35 }}>
                    {shop.openHours}
                  </div>
                </div>
              </div>

              {/* Pickup & Delivery Information */}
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
                  <Truck size={18} color="#16B8A6" />
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-graphite)' }}>
                      {shop.pickupAvailable && shop.deliveryAvailable
                        ? 'Doorstep Pickup & Delivery Available'
                        : shop.pickupAvailable
                          ? 'Doorstep Pickup Available'
                          : 'Drop-off & Atelier Collection'}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                      Free pickup above ₹299 · Garment protection included
                    </div>
                  </div>
                </div>
                <ShieldCheck size={17} color="#125BCE" />
              </div>

              {/* Services & Prices Section */}
              <section aria-label="Services and Prices" style={{ marginTop: 22 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 8,
                    marginBottom: 12,
                  }}
                >
                  <h2 style={{ fontSize: 18, fontWeight: 800, color: '#172D3B' }}>
                    Services &amp; Prices
                  </h2>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#5F7584' }}>
                    {filteredPrices.length} option{filteredPrices.length === 1 ? '' : 's'}
                  </span>
                </div>

                {/* Readable Multi-Row Liquid Glass Category Selector (Never Cramped/Clipped) */}
                <div className="rns-shop-cat-grid" role="tablist" aria-label="Shop service categories">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedCat === 'all'}
                    onClick={() => handleSelectCat('all')}
                    className={`rns-shop-cat-pill ${selectedCat === 'all' ? 'is-active' : ''}`}
                  >
                    {selectedCat === 'all' && (
                      <motion.span
                        layoutId="shop-cat-active-pill"
                        className="rns-shop-cat-pill-bg"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                    <span className="rns-shop-cat-pill-text">All</span>
                  </button>

                  {primaryCategories.map((cat) => {
                    const active = selectedCat === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleSelectCat(cat.id)}
                        className={`rns-shop-cat-pill ${active ? 'is-active' : ''}`}
                      >
                        {active && (
                          <motion.span
                            layoutId="shop-cat-active-pill"
                            className="rns-shop-cat-pill-bg"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          />
                        )}
                        <span className="rns-shop-cat-pill-text">{cat.label}</span>
                      </button>
                    );
                  })}

                  {hasExtraCategories && (
                    <button
                      type="button"
                      aria-expanded={moreExpanded}
                      onClick={() => setMoreExpanded((prev) => !prev)}
                      className={`rns-shop-cat-pill ${isExtraSelected ? 'is-active' : ''}`}
                    >
                      {isExtraSelected && (
                        <motion.span
                          layoutId="shop-cat-active-pill"
                          className="rns-shop-cat-pill-bg"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        />
                      )}
                      <span className="rns-shop-cat-pill-text" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <span>More</span>
                        {moreExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      </span>
                    </button>
                  )}
                </div>

                {/* Expandable Additional Services Row (Shoe Care, Home Textiles) */}
                <AnimatePresence initial={false}>
                  {hasExtraCategories && moreExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: 8,
                          paddingTop: 8,
                        }}
                      >
                        {extraCategories.map((cat) => {
                          const active = selectedCat === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => handleSelectCat(cat.id)}
                              className={`rns-shop-cat-pill is-extra ${active ? 'is-active' : ''}`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="shop-cat-active-pill"
                                  className="rns-shop-cat-pill-bg"
                                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                />
                              )}
                              <span className="rns-shop-cat-pill-text">{cat.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Structured Pricing Cards */}
                <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {visiblePrices.length === 0 ? (
                    <div className="rns-card" style={{ padding: 18, textAlign: 'center' }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#172D3B' }}>
                        No listed prices in this category
                      </div>
                      <p style={{ fontSize: 12.5, color: '#5F7584', marginTop: 4 }}>
                        Select All or contact the atelier during pickup scheduling.
                      </p>
                    </div>
                  ) : (
                    visiblePrices.map((item) => {
                      const unitMeta = formatUnitMeta(item.unit);
                      const hasValidPrice = typeof item.price === 'number' && item.price > 0;
                      return (
                        <div
                          key={item.id}
                          className="rns-card rns-shop-price-card"
                        >
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                              <span style={{ fontSize: 14.5, fontWeight: 700, color: '#172D3B' }}>
                                {item.name}
                              </span>
                              {item.popular && (
                                <span
                                  style={{
                                    fontSize: 10,
                                    fontWeight: 800,
                                    color: '#125BCE',
                                    background: 'rgba(40, 120, 240, 0.12)',
                                    padding: '2px 8px',
                                    borderRadius: 99,
                                  }}
                                >
                                  Popular
                                </span>
                              )}
                            </div>

                            <div style={{ fontSize: 12, color: '#5F7584', marginTop: 3, fontWeight: 500 }}>
                              {unitMeta.label}
                            </div>

                            {item.description && (
                              <div style={{ fontSize: 11.5, color: '#3E5463', marginTop: 4, lineHeight: 1.35 }}>
                                {item.description}
                              </div>
                            )}
                          </div>

                          <div style={{ textAlign: 'right', flexShrink: 0 }}>
                            {hasValidPrice ? (
                              <div
                                style={{
                                  fontFamily: 'var(--font-display)',
                                  fontSize: 15.5,
                                  fontWeight: 800,
                                  color: '#172D3B',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {formatINR(item.price)}
                                <span style={{ fontSize: 12, fontWeight: 600, color: '#5F7584' }}>
                                  {' '}
                                  / {unitMeta.suffix}
                                </span>
                              </div>
                            ) : (
                              <span
                                style={{
                                  fontSize: 12.5,
                                  fontWeight: 700,
                                  color: '#125BCE',
                                }}
                              >
                                Price on request
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Show More / Show Fewer Toggle when > 4 items */}
                {filteredPrices.length > INITIAL_VISIBLE_PRICE_COUNT && (
                  <button
                    type="button"
                    onClick={() => setShowAllPrices((prev) => !prev)}
                    className="rns-btn rns-btn-glass"
                    style={{
                      width: '100%',
                      marginTop: 10,
                      minHeight: 40,
                      fontSize: 13,
                      color: '#125BCE',
                    }}
                  >
                    {showAllPrices
                      ? 'Show fewer'
                      : `Show more (${hiddenPriceCount} more)`}
                  </button>
                )}
              </section>

              {/* Customer Reviews */}
              <div style={{ marginTop: 24 }}>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10, color: '#172D3B' }}>
                  Customer Reviews
                </h3>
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

          {/* Sticky Pearl-Glass Booking Bar (Hidden automatically if another modal stacks above) */}
          {!shouldHideBookingBar && (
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
                  <div style={{ fontSize: 11, color: 'var(--ink-muted)', fontWeight: 600 }}>
                    {selectedCategoryLabel ? `${selectedCategoryLabel} from` : 'Starting from'}
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--ink-graphite)' }}>
                    {activeStartingPrice !== null ? formatINR(activeStartingPrice) : 'Price on request'}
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
          )}
        </div>
      </div>
    </OverlayPortal>
  );
};
