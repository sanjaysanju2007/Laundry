import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ShieldCheck,
  Sparkles,
  Tag,
  X,
  AlertCircle,
} from 'lucide-react';
import type { PromoOffer } from '../../types/rinsely';
import { OverlayPortal } from '../../context/OverlayContext';
import { useOverlayRegistration } from '../../context/overlayHooks';
import { evaluateOfferEligibility, formatOfferDate } from '../../utils/authCrypto';
import { copyCodeToClipboard, getOfferTerms, OFFER_THEME_MAP } from './offerTheme';

interface OfferDetailModalProps {
  offer: PromoOffer | null;
  redeemedCodes?: string[];
  onClose: () => void;
  onClaimOffer: (offer: PromoOffer) => void;
  onToast?: (msg: string) => void;
}

export const OfferDetailModal: React.FC<OfferDetailModalProps> = ({
  offer,
  redeemedCodes = [],
  onClose,
  onClaimOffer,
  onToast,
}) => {
  const [copied, setCopied] = useState(false);
  const { zIndex } = useOverlayRegistration('offer-detail-modal', Boolean(offer), onClose, {
    hideBottomNav: true,
    hideBookingBar: true,
  });

  if (!offer) return null;

  const theme = OFFER_THEME_MAP[offer.accentTheme] ?? OFFER_THEME_MAP.ocean;
  const eligibility = evaluateOfferEligibility(offer, { redeemedCodes });
  const terms = getOfferTerms(offer);

  const handleCopy = async () => {
    const ok = await copyCodeToClipboard(offer.code);
    if (ok) {
      setCopied(true);
      onToast?.(`Code ${offer.code} copied to clipboard`);
      setTimeout(() => setCopied(false), 1800);
    } else {
      onToast?.(`Use code ${offer.code} at checkout`);
    }
  };

  return (
    <OverlayPortal>
      <div
        className="rns-sheet-backdrop is-fullscreen-sheet"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label={`Offer details: ${offer.headline}`}
        style={{ zIndex }}
      >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="rns-sheet-modal is-compact-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Photographic Hero Header */}
        <div
          className="rns-media-clip"
          style={{
            position: 'relative',
            height: 'clamp(210px, 30dvh, 270px)',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: 'max(14px, env(safe-area-inset-top)) 18px 18px',
          }}
        >
          <img
            src={offer.image}
            alt={offer.headline}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(23,45,59,0.24) 0%, rgba(23,45,59,0.42) 48%, rgba(23,45,59,0.90) 100%)',
              pointerEvents: 'none',
            }}
          />

          <div
            style={{
              position: 'relative',
              zIndex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span
                style={{
                  padding: '6px 12px',
                  borderRadius: 99,
                  background: theme.badgeBg,
                  color: theme.badgeText,
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: '0.03em',
                  boxShadow: '0 6px 18px rgba(23, 45, 59, 0.25)',
                }}
              >
                {offer.discountLabel}
              </span>
              <span
                style={{
                  padding: '5px 11px',
                  borderRadius: 99,
                  background: 'rgba(255, 255, 255, 0.22)',
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 255, 255, 0.42)',
                  color: '#FFFFFF',
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                }}
              >
                {offer.badge}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close offer details"
              className="rns-btn rns-btn-glass rns-btn-icon"
              style={{ width: 38, height: 38, minHeight: 38 }}
            >
              <X size={18} color="#172D3B" />
            </button>
          </div>

          <div style={{ position: 'relative', zIndex: 1, color: '#FFFFFF' }}>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(23px, 3vw, 29px)',
                fontWeight: 800,
                lineHeight: 1.14,
                letterSpacing: '-0.025em',
                color: '#FFFFFF',
              }}
            >
              {offer.headline}
            </h2>
            <p
              style={{
                marginTop: 6,
                fontSize: 14,
                lineHeight: 1.45,
                color: 'rgba(245, 248, 247, 0.94)',
                maxWidth: 520,
              }}
            >
              {offer.subheadline}
            </p>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="rns-scroll-area" style={{ padding: '18px 18px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Promo Code Card */}
          <div
            className="rns-glass-prismatic"
            style={{
              padding: '14px 16px',
              borderRadius: 22,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink-muted)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                Promo Code
              </div>
              <div
                style={{
                  marginTop: 3,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  fontFamily: 'var(--font-display)',
                  fontSize: 19,
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  color: '#125BCE',
                }}
              >
                <Tag size={16} color="#125BCE" />
                <span>{offer.code}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="rns-btn rns-btn-glass"
              style={{
                minHeight: 40,
                padding: '0 16px',
                fontSize: 13,
                color: copied ? '#0F766E' : '#172D3B',
                borderColor: copied ? 'rgba(22, 184, 166, 0.45)' : undefined,
              }}
            >
              {copied ? <Check size={15} color="#16B8A6" /> : <Copy size={14} color="#125BCE" />}
              <span>{copied ? 'Copied!' : 'Copy code'}</span>
            </button>
          </div>

          {/* Eligibility & Validity Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
            <div className="rns-card" style={{ padding: 14, borderRadius: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 700, color: eligibility.eligible ? '#0F766E' : '#B91C1C' }}>
                {eligibility.eligible ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                <span>Eligibility</span>
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink-graphite)', marginTop: 5 }}>
                {eligibility.statusLabel}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                {eligibility.reason ??
                  (offer.minOrderValue > 0 ? `Min. order ${`₹${offer.minOrderValue}`}` : 'No minimum order')}
              </div>
            </div>

            <div className="rns-card" style={{ padding: 14, borderRadius: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 700, color: '#125BCE' }}>
                {eligibility.isExpiringSoon ? <Clock size={15} /> : <Calendar size={15} />}
                <span>Offer Validity</span>
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink-graphite)', marginTop: 5 }}>
                Until {formatOfferDate(offer.validUntil)}
              </div>
              <div style={{ fontSize: 11.5, color: eligibility.isExpiringSoon ? '#D97724' : 'var(--ink-muted)', fontWeight: eligibility.isExpiringSoon ? 600 : 400, marginTop: 2 }}>
                {eligibility.daysRemaining <= 0
                  ? 'Ends today'
                  : eligibility.isExpiringSoon
                    ? `Ends in ${eligibility.daysRemaining} day${eligibility.daysRemaining === 1 ? '' : 's'}`
                    : `Valid from ${formatOfferDate(offer.validFrom)}`}
              </div>
            </div>
          </div>

          {/* Minimum Order & Savings Summary */}
          <div className="rns-card" style={{ padding: 15, borderRadius: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13.5, fontWeight: 700, color: 'var(--ink-graphite)' }}>
              <ShieldCheck size={16} color="#16B8A6" />
              <span>Offer Highlights &amp; Terms</span>
            </div>
            <ul
              style={{
                margin: 0,
                paddingLeft: 18,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                fontSize: 13,
                lineHeight: 1.48,
                color: 'var(--ink-secondary)',
              }}
            >
              {terms.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="rns-sheet-footer">
          <div
            className="rns-glass-strong"
            style={{
              padding: '10px 14px',
              borderRadius: 24,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontSize: 11, color: 'var(--ink-muted)', fontWeight: 600 }}>
                {offer.minOrderValue > 0 ? `Min. order ₹${offer.minOrderValue}` : 'Instant savings'}
              </div>
              <div style={{ fontSize: 15, fontWeight: 800, color: '#172D3B' }}>
                {offer.discountLabel} · {offer.code}
              </div>
            </div>

            <button
              type="button"
              disabled={!eligibility.eligible}
              onClick={() => onClaimOffer(offer)}
              className="rns-btn rns-btn-primary"
              style={{ minHeight: 44, padding: '0 22px', fontSize: 14 }}
            >
              <Sparkles size={15} />
              <span>{eligibility.eligible ? offer.ctaLabel ?? 'Claim Offer' : eligibility.statusLabel}</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
    </OverlayPortal>
  );
};
