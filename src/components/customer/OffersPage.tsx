import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Copy,
  Crown,
  FileText,
  Sparkles,
  Tag,
  Truck,
} from 'lucide-react';
import type { OfferAudience, OfferFilterCategory, PromoOffer } from '../../types/rinsely';
import {
  evaluateOfferEligibility,
  formatOfferDate,
  isOfferCurrentlyValid,
} from '../../utils/authCrypto';
import {
  copyCodeToClipboard,
  OFFER_FILTER_TABS,
  OFFER_THEME_MAP,
  resolveOfferCategory,
} from './offerTheme';

interface OffersPageProps {
  offers: PromoOffer[];
  redeemedCodes?: string[];
  onBackHome: () => void;
  onClaimOffer: (offer: PromoOffer) => void;
  onInspectOffer: (offer: PromoOffer) => void;
  onToast?: (msg: string) => void;
  layout?: 'mobile' | 'desktop';
  reducedMotion?: boolean;
}

const AUDIENCE_CHIPS: { id: OfferAudience; label: string }[] = [
  { id: 'all', label: 'All Deals' },
  { id: 'first-order', label: 'First Order' },
  { id: 'exclusive', label: 'Exclusive' },
  { id: 'limited-time', label: 'Limited Time' },
];

export const OffersPage: React.FC<OffersPageProps> = ({
  offers,
  redeemedCodes = [],
  onBackHome,
  onClaimOffer,
  onInspectOffer,
  onToast,
  layout = 'mobile',
  reducedMotion = false,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<OfferFilterCategory>('all');
  const [selectedAudience, setSelectedAudience] = useState<OfferAudience>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Strictly exclude expired or paused offers
  const activeOffers = useMemo(
    () => offers.filter((offer) => isOfferCurrentlyValid(offer)),
    [offers]
  );

  const filteredOffers = useMemo(() => {
    return activeOffers.filter((offer) => {
      const catMatch =
        selectedCategory === 'all' || resolveOfferCategory(offer) === selectedCategory;
      const audMatch =
        selectedAudience === 'all' ||
        (selectedAudience === 'first-order' && (offer.firstOrderOnly || offer.audience === 'first-order')) ||
        (selectedAudience === 'exclusive' && (offer.isExclusive || offer.audience === 'exclusive')) ||
        (selectedAudience === 'limited-time' && (offer.isLimitedTime || offer.audience === 'limited-time'));
      return catMatch && audMatch;
    });
  }, [activeOffers, selectedCategory, selectedAudience]);

  const featuredBannerOffer = activeOffers[0] ?? null;

  const handleCopy = async (offer: PromoOffer) => {
    const ok = await copyCodeToClipboard(offer.code);
    if (ok) {
      setCopiedId(offer.id);
      onToast?.(`Copied code ${offer.code}`);
      setTimeout(() => {
        setCopiedId((curr) => (curr === offer.id ? null : curr));
      }, 1700);
    } else {
      onToast?.(`Use code ${offer.code} at checkout`);
    }
  };

  return (
    <div className={layout === 'desktop' ? 'rns-animate-in' : 'rns-page-pad rns-animate-in'}>
      {/* Top Navigation Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <button
          type="button"
          onClick={onBackHome}
          className="rns-btn rns-btn-glass"
          style={{ minHeight: 38, padding: '0 14px', fontSize: 13 }}
        >
          <ArrowLeft size={15} />
          <span>Back to Home</span>
        </button>

        <span
          className="rns-pill"
          style={{
            background: 'rgba(22, 184, 166, 0.14)',
            color: '#0F766E',
            fontWeight: 700,
          }}
        >
          <Sparkles size={12} />
          <span>{activeOffers.length} Active Offers</span>
        </span>
      </div>

      {/* Editorial Offers Hero Banner */}
      <section className="rns-media-clip rns-offers-page-hero">
        <img
          src="/images/hero-fabric.jpg"
          alt="Freshly laundered linen fabrics"
          className="rns-offer-bg-img"
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(125deg, rgba(18, 91, 206, 0.90) 0%, rgba(23, 45, 59, 0.78) 54%, rgba(22, 184, 166, 0.72) 100%)',
            pointerEvents: 'none',
          }}
        />

        <div className="rns-offers-page-hero-inner">
          <div style={{ maxWidth: 560 }}>
            <div className="rns-offer-hero-eyebrow">
              <Sparkles size={13} color="#C8F36B" />
              <span>RINSELY OFFERS &amp; PERKS</span>
            </div>

            <h1 className="rns-offers-page-hero-title">
              Offers made for you.
            </h1>
            <p className="rns-offers-page-hero-sub">
              More freshness. More savings. Claim first-order discounts, free doorstep pickup, and atelier-exclusive perks across every garment care service.
            </p>
          </div>

          {featuredBannerOffer && (
            <div className="rns-offers-page-hero-highlight">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: 99,
                    background: '#C8F36B',
                    color: '#172D3B',
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  {featuredBannerOffer.discountLabel}
                </span>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#71DFD0' }}>
                  Code: {featuredBannerOffer.code}
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 800, color: '#FFFFFF', marginTop: 8 }}>
                {featuredBannerOffer.headline}
              </div>
              <div style={{ fontSize: 12.5, color: 'rgba(245,248,247,0.9)', marginTop: 3 }}>
                {featuredBannerOffer.subheadline}
              </div>
              <button
                type="button"
                onClick={() => onClaimOffer(featuredBannerOffer)}
                className="rns-btn rns-btn-liquid"
                style={{ width: '100%', marginTop: 12, minHeight: 40, fontSize: 13.5, fontWeight: 700 }}
              >
                <span>{featuredBannerOffer.ctaLabel ?? 'Claim Offer'}</span>
                <ArrowRight size={14} color="#125BCE" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Primary Category Filters */}
      <div
        className={layout === 'desktop' ? 'rns-offers-filter-wrap' : 'rns-hscroll rns-offers-filter-scroll'}
        role="tablist"
        aria-label="Filter offers by service category"
      >
        {OFFER_FILTER_TABS.map((tab) => {
          const active = selectedCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(tab.id)}
              className={`rns-btn rns-offers-filter-pill ${active ? 'is-active' : ''}`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Audience / Deal Type Quick Chips */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 18,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
          {AUDIENCE_CHIPS.map((chip) => {
            const active = selectedAudience === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setSelectedAudience(chip.id)}
                className={`rns-offers-audience-chip ${active ? 'is-active' : ''}`}
              >
                {chip.id === 'exclusive' && <Crown size={12} />}
                {chip.id === 'limited-time' && <Clock size={12} />}
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>

        <span className="rns-type-support" style={{ fontSize: 12.5 }}>
          Showing {filteredOffers.length} of {activeOffers.length} offers
        </span>
      </div>

      {/* Offers Grid / Empty State */}
      {filteredOffers.length === 0 ? (
        <div
          className="rns-card"
          style={{
            padding: '36px 22px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <Tag size={26} color="#125BCE" />
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: '#172D3B' }}>
            No matching active offers
          </div>
          <p className="rns-type-support" style={{ maxWidth: 360 }}>
            Try switching category or deal filters to see all available RINSELY promotions.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSelectedAudience('all');
            }}
            className="rns-btn rns-btn-primary"
            style={{ marginTop: 6, minHeight: 40, padding: '0 18px', fontSize: 13 }}
          >
            Show All Offers
          </button>
        </div>
      ) : (
        <div className={layout === 'desktop' ? 'rns-offers-page-grid' : 'rns-offers-page-stack'}>
          {filteredOffers.map((offer) => {
            const theme = OFFER_THEME_MAP[offer.accentTheme] ?? OFFER_THEME_MAP.ocean;
            const eligibility = evaluateOfferEligibility(offer, { redeemedCodes });
            const isCopied = copiedId === offer.id;

            return (
              <motion.article
                key={offer.id}
                whileHover={layout === 'desktop' && !reducedMotion ? { y: -3 } : undefined}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="rns-card rns-offer-page-card"
              >
                {/* Photographic Card Header */}
                <div
                  className="rns-media-clip rns-offer-page-card-media"
                  onClick={() => onInspectOffer(offer)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onInspectOffer(offer);
                    }
                  }}
                >
                  <img
                    src={offer.image}
                    alt={offer.headline}
                    className="rns-offer-bg-img"
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(180deg, rgba(23,45,59,0.16) 0%, rgba(23,45,59,0.34) 48%, rgba(23,45,59,0.82) 100%)',
                      pointerEvents: 'none',
                    }}
                  />

                  <div className="rns-offer-top-row">
                    <span
                      className="rns-offer-discount-badge"
                      style={{
                        background: theme.badgeBg,
                        color: theme.badgeText,
                      }}
                    >
                      {offer.freePickupPerk && <Truck size={12} />}
                      <span>{offer.discountLabel}</span>
                    </span>

                    <span className="rns-offer-glass-tag">
                      {offer.isLimitedTime && eligibility.daysRemaining <= 31
                        ? `Ends in ${Math.max(1, eligibility.daysRemaining)}d`
                        : offer.badge}
                    </span>
                  </div>

                  <div style={{ position: 'relative', zIndex: 1, color: '#FFFFFF' }}>
                    <h3 className="rns-offer-page-card-title">{offer.headline}</h3>
                  </div>
                </div>

                {/* Card Details Body */}
                <div className="rns-offer-page-card-body">
                  <p className="rns-offer-page-card-desc">{offer.subheadline}</p>

                  {/* Validity & Min Order Specs */}
                  <div className="rns-offer-meta-row">
                    <span className="rns-offer-meta-pill">
                      <Calendar size={12} color="#125BCE" />
                      <span>Valid until {formatOfferDate(offer.validUntil)}</span>
                    </span>
                    <span className="rns-offer-meta-pill">
                      <Tag size={12} color="#16B8A6" />
                      <span>
                        {offer.minOrderValue > 0 ? `Min. order ₹${offer.minOrderValue}` : 'No minimum'}
                      </span>
                    </span>
                  </div>

                  {/* Promo Code Copy Box */}
                  <div className="rns-offer-copy-box">
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--ink-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Promo Code
                      </div>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 800, color: '#125BCE', letterSpacing: '0.05em' }}>
                        {offer.code}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(offer)}
                      className="rns-btn rns-btn-soft"
                      style={{
                        minHeight: 34,
                        padding: '0 12px',
                        fontSize: 12,
                        color: isCopied ? '#0F766E' : '#172D3B',
                        background: isCopied ? 'rgba(113, 223, 208, 0.34)' : '#E6EFEF',
                      }}
                    >
                      {isCopied ? <Check size={13} color="#16B8A6" /> : <Copy size={13} color="#125BCE" />}
                      <span>{isCopied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  {/* Actions Row */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 'auto', paddingTop: 4 }}>
                    <button
                      type="button"
                      disabled={!eligibility.eligible}
                      onClick={() => onClaimOffer(offer)}
                      className="rns-btn rns-btn-primary"
                      style={{ flex: 1, minHeight: 42, padding: '0 16px', fontSize: 13.5 }}
                    >
                      <span>{eligibility.eligible ? offer.ctaLabel ?? 'Claim Offer' : eligibility.statusLabel}</span>
                      <ArrowRight size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onInspectOffer(offer)}
                      className="rns-btn rns-btn-glass"
                      style={{ minHeight: 42, padding: '0 13px', fontSize: 12.5 }}
                      aria-label={`Terms and details for ${offer.headline}`}
                    >
                      <FileText size={14} color="#125BCE" />
                      <span>Terms</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
};
