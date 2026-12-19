import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Info,
  Sparkles,
  Tag,
} from 'lucide-react';
import type { PromoOffer } from '../../types/rinsely';
import { isOfferCurrentlyValid } from '../../utils/authCrypto';
import { copyCodeToClipboard, OFFER_THEME_MAP } from './offerTheme';

interface OffersSpotlightProps {
  offers: PromoOffer[];
  onClaimOffer: (offer: PromoOffer) => void;
  onInspectOffer: (offer: PromoOffer) => void;
  onViewAllOffers: () => void;
  onToast?: (msg: string) => void;
  layout?: 'mobile' | 'desktop';
  reducedMotion?: boolean;
}

const AUTO_SCROLL_INTERVAL_MS = 6000;
const MOBILE_GLIDE_DURATION_MS = 1100;
const DESKTOP_GLIDE_DURATION_S = 1.15;

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

const desktopSlideVariants = {
  enter: (dir: number) => ({
    x: dir >= 0 ? '100%' : '-100%',
    opacity: 0.45,
  }),
  center: {
    x: '0%',
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir >= 0 ? '-100%' : '100%',
    opacity: 0.25,
  }),
};

export const OffersSpotlight: React.FC<OffersSpotlightProps> = ({
  offers,
  onClaimOffer,
  onInspectOffer,
  onViewAllOffers,
  onToast,
  layout = 'mobile',
  reducedMotion = false,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const scrollAnimRef = useRef<number | null>(null);
  const scrollSettleTimerRef = useRef<number | null>(null);
  const mobileIndexRef = useRef(0);
  const domIndexRef = useRef(1);
  const dragStateRef = useRef<{ active: boolean; startX: number; startLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    startLeft: 0,
    moved: false,
  });
  const [mobileIndex, setMobileIndex] = useState(0);
  const [desktopOffset, setDesktopOffset] = useState(0);
  const [slideDirection, setSlideDirection] = useState(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isTouching, setIsTouching] = useState(false);
  const [interactionTick, setInteractionTick] = useState(0);

  const validOffers = useMemo(
    () => offers.filter((offer) => isOfferCurrentlyValid(offer)),
    [offers]
  );

  // Cloned head/tail slides allow seamless forward looping from last card -> first card without rewinding
  const mobileSlides = useMemo(() => {
    const count = validOffers.length;
    if (count === 0) return [];
    if (count === 1) {
      return [{ offer: validOffers[0], realIdx: 0, key: validOffers[0].id }];
    }
    return [
      { offer: validOffers[count - 1], realIdx: count - 1, key: `clone-head-${validOffers[count - 1].id}` },
      ...validOffers.map((offer, idx) => ({ offer, realIdx: idx, key: offer.id })),
      { offer: validOffers[0], realIdx: 0, key: `clone-tail-${validOffers[0].id}` },
    ];
  }, [validOffers]);

  const getCenteredScrollLeft = useCallback((el: HTMLDivElement, domIdx: number): number => {
    const cards = Array.from(el.children) as HTMLElement[];
    const card = cards[domIdx];
    if (!card) return 0;
    const rawTarget = card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2;
    const maxScrollLeft = Math.max(0, el.scrollWidth - el.clientWidth);
    return Math.round(Math.max(0, Math.min(maxScrollLeft, rawTarget)));
  }, []);

  // Continuous 60fps scroll-linked coverflow pop-up transform
  const updateCoverflowTransforms = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const cards = Array.from(el.children) as HTMLElement[];
    if (cards.length === 0) return;

    const viewportCenter = el.scrollLeft + el.clientWidth / 2;
    const step =
      cards.length >= 2
        ? Math.max(1, cards[1].offsetLeft - cards[0].offsetLeft)
        : Math.max(1, cards[0].offsetWidth + 12);

    cards.forEach((card) => {
      if (reducedMotion) {
        card.style.transform = '';
        card.style.opacity = '';
        return;
      }
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.min(1, Math.abs(cardCenter - viewportCenter) / step);
      const scale = 1 - dist * 0.085; // 1.0 -> 0.915
      const liftY = -4 + dist * 7; // -4px -> +3px
      const opacity = 1 - dist * 0.22; // 1.0 -> 0.78
      card.style.transform = `translate3d(0, ${liftY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      card.style.opacity = opacity.toFixed(3);
    });
  }, [reducedMotion]);

  const cancelMobileGlide = useCallback(() => {
    if (scrollAnimRef.current !== null) {
      window.cancelAnimationFrame(scrollAnimRef.current);
      scrollAnimRef.current = null;
    }
    if (scrollSettleTimerRef.current !== null) {
      window.clearTimeout(scrollSettleTimerRef.current);
      scrollSettleTimerRef.current = null;
    }
    if (trackRef.current) {
      trackRef.current.style.scrollSnapType = '';
    }
  }, []);

  const teleportToDomIndex = useCallback(
    (domIdx: number, realIdx: number) => {
      const el = trackRef.current;
      if (!el) return;
      el.style.scrollSnapType = 'none';
      el.scrollLeft = getCenteredScrollLeft(el, domIdx);
      domIndexRef.current = domIdx;
      mobileIndexRef.current = realIdx;
      setMobileIndex(realIdx);
      updateCoverflowTransforms();
      // Force layout before restoring CSS scroll-snap so no reverse scroll animates
      void el.offsetWidth;
      el.style.scrollSnapType = '';
    },
    [getCenteredScrollLeft, updateCoverflowTransforms]
  );

  // Position mobile carousel on real Card 1 (domIdx 1) initially and on resize
  useEffect(() => {
    if (layout !== 'mobile' || validOffers.length <= 1) return;
    const el = trackRef.current;
    if (!el) return;

    const place = () => {
      const realIdx = Math.min(mobileIndexRef.current, validOffers.length - 1);
      teleportToDomIndex(realIdx + 1, realIdx);
    };

    place();
    const ro = new ResizeObserver(() => {
      if (scrollAnimRef.current === null && !dragStateRef.current.active) {
        place();
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [layout, validOffers.length, teleportToDomIndex]);

  const scrollToDomSlide = useCallback(
    (targetDomIdx: number, targetRealIdx: number) => {
      const el = trackRef.current;
      if (!el) return;
      cancelMobileGlide();

      const count = validOffers.length;
      if (reducedMotion || count <= 1) {
        const finalDom = count > 1 ? targetRealIdx + 1 : 0;
        teleportToDomIndex(finalDom, targetRealIdx);
        return;
      }

      // Normalize if currently parked on a cloned edge before starting a new glide
      let workingDom = domIndexRef.current;
      if (workingDom === 0) {
        teleportToDomIndex(count, count - 1);
        workingDom = count;
      } else if (workingDom === count + 1) {
        teleportToDomIndex(1, 0);
        workingDom = 1;
      }

      // Recompute target relative to normalized DOM index if wrapping
      const resolvedTargetDom = Math.max(0, Math.min(count + 1, targetDomIdx));
      const targetLeft = getCenteredScrollLeft(el, resolvedTargetDom);
      const startLeft = el.scrollLeft;
      const distance = targetLeft - startLeft;

      domIndexRef.current = resolvedTargetDom;
      mobileIndexRef.current = targetRealIdx;
      setMobileIndex(targetRealIdx);

      if (Math.abs(distance) < 1) {
        updateCoverflowTransforms();
        return;
      }

      el.style.scrollSnapType = 'none';
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / MOBILE_GLIDE_DURATION_MS);
        const eased = easeInOutQuart(progress);
        el.scrollLeft = startLeft + distance * eased;
        updateCoverflowTransforms();

        if (progress < 1) {
          scrollAnimRef.current = window.requestAnimationFrame(step);
        } else {
          scrollAnimRef.current = null;
          // Silently unwrap clone -> real card in-place so next move continues seamlessly forward
          if (resolvedTargetDom === count + 1) {
            teleportToDomIndex(1, 0);
          } else if (resolvedTargetDom === 0) {
            teleportToDomIndex(count, count - 1);
          } else {
            el.scrollLeft = targetLeft;
            el.style.scrollSnapType = '';
            updateCoverflowTransforms();
          }
        }
      };

      void workingDom;
      scrollAnimRef.current = window.requestAnimationFrame(step);
    },
    [cancelMobileGlide, getCenteredScrollLeft, reducedMotion, teleportToDomIndex, updateCoverflowTransforms, validOffers.length]
  );

  useEffect(() => cancelMobileGlide, [cancelMobileGlide]);

  // Auto-advance slowly forward through every card every 6 seconds on both mobile and desktop
  useEffect(() => {
    if (reducedMotion || isTouching || validOffers.length <= 1) return;

    const timer = window.setInterval(() => {
      if (layout === 'desktop') {
        setSlideDirection(1);
        setDesktopOffset((prev) => (prev + 1) % validOffers.length);
      } else {
        const nextReal = (mobileIndexRef.current + 1) % validOffers.length;
        // Always step forward (+1 DOM index), using the tail clone after the last card
        const nextDom = domIndexRef.current + 1;
        scrollToDomSlide(nextDom, nextReal);
      }
    }, AUTO_SCROLL_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [layout, reducedMotion, isTouching, validOffers.length, interactionTick, scrollToDomSlide]);

  if (validOffers.length === 0) {
    return null;
  }

  const handleCopy = async (e: React.MouseEvent, offer: PromoOffer) => {
    e.stopPropagation();
    const ok = await copyCodeToClipboard(offer.code);
    if (ok) {
      setCopiedId(offer.id);
      onToast?.(`Copied code ${offer.code}`);
      setTimeout(() => {
        setCopiedId((curr) => (curr === offer.id ? null : curr));
      }, 1700);
    } else {
      onToast?.(`Promo code: ${offer.code}`);
    }
  };

  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    updateCoverflowTransforms();

    if (scrollAnimRef.current !== null) return;

    const viewportCenter = el.scrollLeft + el.clientWidth / 2;
    const cards = Array.from(el.children) as HTMLElement[];
    let closestDom = 0;
    let minDist = Infinity;
    cards.forEach((card, i) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(cardCenter - viewportCenter);
      if (dist < minDist) {
        minDist = dist;
        closestDom = i;
      }
    });

    const slideMeta = mobileSlides[closestDom];
    if (slideMeta) {
      domIndexRef.current = closestDom;
      if (slideMeta.realIdx !== mobileIndexRef.current) {
        mobileIndexRef.current = slideMeta.realIdx;
        setMobileIndex(slideMeta.realIdx);
      }
    }

    // After manual swipe settles on a cloned edge, silently unwrap to the matching real slide
    if (validOffers.length > 1) {
      if (scrollSettleTimerRef.current !== null) {
        window.clearTimeout(scrollSettleTimerRef.current);
      }
      scrollSettleTimerRef.current = window.setTimeout(() => {
        if (scrollAnimRef.current !== null || dragStateRef.current.active) return;
        if (domIndexRef.current === 0) {
          teleportToDomIndex(validOffers.length, validOffers.length - 1);
        } else if (domIndexRef.current === validOffers.length + 1) {
          teleportToDomIndex(1, 0);
        }
      }, 140);
    }
  };

  const handleManualMobileDot = (idx: number) => {
    setInteractionTick((t) => t + 1);
    const targetDom = validOffers.length > 1 ? idx + 1 : 0;
    scrollToDomSlide(targetDom, idx);
  };

  const handleMobilePrev = () => {
    setInteractionTick((t) => t + 1);
    const prevReal = (mobileIndexRef.current - 1 + validOffers.length) % validOffers.length;
    const prevDom = validOffers.length > 1 ? domIndexRef.current - 1 : 0;
    scrollToDomSlide(prevDom, prevReal);
  };

  const handleMobileNext = () => {
    setInteractionTick((t) => t + 1);
    const nextReal = (mobileIndexRef.current + 1) % validOffers.length;
    const nextDom = validOffers.length > 1 ? domIndexRef.current + 1 : 0;
    scrollToDomSlide(nextDom, nextReal);
  };

  const handleDesktopPrev = () => {
    setInteractionTick((t) => t + 1);
    setSlideDirection(-1);
    setDesktopOffset((prev) => (prev - 1 + validOffers.length) % validOffers.length);
  };

  const handleDesktopNext = () => {
    setInteractionTick((t) => t + 1);
    setSlideDirection(1);
    setDesktopOffset((prev) => (prev + 1) % validOffers.length);
  };

  // Desktop 3-card spotlight window with seamless wrap-around rotation
  const visibleCount = Math.min(3, validOffers.length);
  const desktopTrio = Array.from({ length: visibleCount }, (_, i) => {
    const idx = (desktopOffset + i) % validOffers.length;
    return validOffers[idx];
  }).filter((o): o is PromoOffer => Boolean(o));

  const featuredOffer = desktopTrio[0];
  const secondaryOffers = desktopTrio.slice(1);

  return (
    <section
      aria-label="Offers made for you"
      className={layout === 'desktop' ? 'rns-offers-section-desktop' : 'rns-offers-section-mobile'}
      onTouchStart={() => {
        cancelMobileGlide();
        setIsTouching(true);
      }}
      onTouchEnd={() => {
        setIsTouching(false);
        setInteractionTick((t) => t + 1);
      }}
    >
      {/* Section Header */}
      <div className="rns-offers-header">
        <div className="rns-offers-heading-group">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <h2 className="rns-type-section" style={{ color: '#172D3B' }}>
              Offers made for you
            </h2>

            {layout === 'mobile' && (
              <button
                type="button"
                onClick={onViewAllOffers}
                className="rns-offers-viewall-link"
              >
                <span>View all offers</span>
                <ArrowRight size={14} />
              </button>
            )}
          </div>
          <p className="rns-type-support" style={{ marginTop: 3, color: '#3E5463' }}>
            More freshness. More savings.
          </p>
        </div>

        {layout === 'desktop' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {validOffers.length > 1 && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  aria-label="Previous offers"
                  onClick={handleDesktopPrev}
                  className="rns-btn rns-btn-glass rns-btn-icon"
                  style={{ width: 34, height: 34, minHeight: 34 }}
                >
                  <ChevronLeft size={16} color="#172D3B" />
                </button>
                <button
                  type="button"
                  aria-label="Next offers"
                  onClick={handleDesktopNext}
                  className="rns-btn rns-btn-glass rns-btn-icon"
                  style={{ width: 34, height: 34, minHeight: 34 }}
                >
                  <ChevronRight size={16} color="#172D3B" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onViewAllOffers}
              className="rns-offers-viewall-link"
            >
              <span>View all offers</span>
              <ArrowRight size={15} />
            </button>
          </div>
        )}
      </div>

      {/* DESKTOP 3-PART EDITORIAL COMPOSITION */}
      {layout === 'desktop' && featuredOffer && (
        <div className="rns-offers-spotlight-grid">
          {/* OFFER 01 — Featured Large Photographic Card (~50% width) */}
          <div className="rns-offer-slot-featured">
            <AnimatePresence initial={false} custom={slideDirection}>
              {(() => {
                const theme = OFFER_THEME_MAP[featuredOffer.accentTheme] ?? OFFER_THEME_MAP.ocean;
                const isCopied = copiedId === featuredOffer.id;
                return (
                  <motion.article
                    key={featuredOffer.id}
                    custom={slideDirection}
                    variants={desktopSlideVariants}
                    initial={reducedMotion ? false : 'enter'}
                    animate="center"
                    exit={reducedMotion ? undefined : 'exit'}
                    transition={{ duration: DESKTOP_GLIDE_DURATION_S, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => onInspectOffer(featuredOffer)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onInspectOffer(featuredOffer);
                      }
                    }}
                    className="rns-offer-featured-card"
                  >
                    <img
                      src={featuredOffer.image}
                      alt={featuredOffer.headline}
                      className="rns-offer-bg-img"
                    />
                    {/* Crisp directional contrast scrim so imagery stays vibrant */}
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background:
                          'linear-gradient(180deg, rgba(23,45,59,0.16) 0%, rgba(23,45,59,0.34) 46%, rgba(23,45,59,0.88) 100%)',
                        pointerEvents: 'none',
                      }}
                    />
                    {/* Subtle accent rim glow */}
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background:
                          'radial-gradient(480px 260px at 14% 12%, rgba(40, 120, 240, 0.28), transparent 65%)',
                        pointerEvents: 'none',
                      }}
                    />

                    {/* Top Badges */}
                    <div className="rns-offer-top-row">
                      <span
                        className="rns-offer-discount-badge is-large"
                        style={{
                          background: theme.badgeBg,
                          color: theme.badgeText,
                        }}
                      >
                        <Sparkles size={14} />
                        <span>{featuredOffer.discountLabel}</span>
                      </span>

                      <span className="rns-offer-glass-tag">
                        {featuredOffer.badge}
                      </span>
                    </div>

                    {/* Bottom Content Panel */}
                    <div className="rns-offer-featured-content">
                      <h3 className="rns-offer-featured-title">{featuredOffer.headline}</h3>
                      <p className="rns-offer-featured-desc">{featuredOffer.subheadline}</p>

                      <div className="rns-offer-actions-row">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onClaimOffer(featuredOffer);
                          }}
                          className="rns-btn rns-btn-primary"
                          style={{ minHeight: 44, padding: '0 22px', fontSize: 14 }}
                        >
                          <span>{featuredOffer.ctaLabel ?? 'Claim Offer'}</span>
                          <ArrowRight size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleCopy(e, featuredOffer)}
                          className="rns-offer-code-pill"
                          aria-label={`Copy promo code ${featuredOffer.code}`}
                        >
                          <Tag size={13} color="#71DFD0" />
                          <span>Code: {featuredOffer.code}</span>
                          {isCopied ? (
                            <Check size={13} color="#C8F36B" />
                          ) : (
                            <Copy size={13} color="rgba(255,255,255,0.85)" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onInspectOffer(featuredOffer);
                          }}
                          className="rns-offer-details-btn"
                          aria-label={`View details for ${featuredOffer.headline}`}
                        >
                          <Info size={14} />
                          <span>Details</span>
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })()}
            </AnimatePresence>
          </div>

          {/* RIGHT STACK — SECOND & THIRD MEDIUM PHOTOGRAPHIC CARDS */}
          <div className="rns-offers-secondary-stack">
            {secondaryOffers.map((offer, slotIdx) => {
              const theme = OFFER_THEME_MAP[offer.accentTheme] ?? OFFER_THEME_MAP.teal;
              const isCopied = copiedId === offer.id;
              const showCode = offer.discountType !== 'perk';
              return (
                <div key={`slot-${slotIdx}`} className="rns-offer-slot-secondary">
                  <AnimatePresence initial={false} custom={slideDirection}>
                    <motion.article
                      key={offer.id}
                      custom={slideDirection}
                      variants={desktopSlideVariants}
                      initial={reducedMotion ? false : 'enter'}
                      animate="center"
                      exit={reducedMotion ? undefined : 'exit'}
                      transition={{
                        duration: DESKTOP_GLIDE_DURATION_S,
                        delay: slotIdx * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      onClick={() => onInspectOffer(offer)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onInspectOffer(offer);
                        }
                      }}
                      className="rns-offer-secondary-card"
                    >
                      <img
                        src={offer.image}
                        alt={offer.headline}
                        className="rns-offer-bg-img"
                      />
                      {/* Directional left-to-right scrim for crisp readability + open right photography */}
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background:
                            'linear-gradient(95deg, rgba(23,45,59,0.88) 0%, rgba(23,45,59,0.68) 48%, rgba(23,45,59,0.22) 100%)',
                          pointerEvents: 'none',
                        }}
                      />
                      {/* Distinct color accent bar on left edge */}
                      <div
                        style={{
                          position: 'absolute',
                          top: 16,
                          bottom: 16,
                          left: 0,
                          width: 5,
                          borderTopRightRadius: 6,
                          borderBottomRightRadius: 6,
                          background: theme.accentHex,
                          pointerEvents: 'none',
                        }}
                      />

                      <div className="rns-offer-secondary-inner">
                        <div className="rns-offer-top-row">
                          <span
                            className="rns-offer-discount-badge"
                            style={{
                              background: theme.badgeBg,
                              color: theme.badgeText,
                            }}
                          >
                            {offer.discountLabel}
                          </span>

                          {showCode ? (
                            <button
                              type="button"
                              onClick={(e) => handleCopy(e, offer)}
                              className="rns-offer-code-pill is-compact"
                              aria-label={`Copy promo code ${offer.code}`}
                            >
                              <span>Code: {offer.code}</span>
                              {isCopied ? <Check size={12} color="#C8F36B" /> : <Copy size={12} />}
                            </button>
                          ) : (
                            <span className="rns-offer-glass-tag">{offer.badge}</span>
                          )}
                        </div>

                        <div className="rns-offer-secondary-bottom">
                          <div style={{ minWidth: 0 }}>
                            <h3 className="rns-offer-secondary-title">{offer.headline}</h3>
                            <p className="rns-offer-secondary-desc">{offer.subheadline}</p>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onClaimOffer(offer);
                            }}
                            className="rns-btn rns-btn-liquid"
                            style={{
                              minHeight: 38,
                              padding: '0 16px',
                              fontSize: 13,
                              flexShrink: 0,
                              fontWeight: 700,
                            }}
                          >
                            <span>{offer.ctaLabel ?? 'Claim Offer'}</span>
                            <ArrowRight size={14} color="#125BCE" />
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Desktop Rotation Indicator Dots */}
      {layout === 'desktop' && validOffers.length > 1 && (
        <div className="rns-offers-dots" role="tablist" aria-label="Featured offer rotation" style={{ marginTop: 12 }}>
          {validOffers.map((offer, idx) => {
            const active = idx === desktopOffset;
            return (
              <button
                key={offer.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Spotlight offer ${idx + 1}: ${offer.headline}`}
                onClick={() => {
                  setInteractionTick((t) => t + 1);
                  setSlideDirection(idx >= desktopOffset ? 1 : -1);
                  setDesktopOffset(idx);
                }}
                className={`rns-offers-dot ${active ? 'is-active' : ''}`}
              />
            );
          })}
        </div>
      )}

      {/* MOBILE SWIPEABLE CAROUSEL — OPTIMIZED FOR IPHONE 17 (393x852) */}
      {layout === 'mobile' && (
        <div>
          <div
            ref={trackRef}
            onScroll={handleTrackScroll}
            onPointerDown={(e) => {
              if (e.pointerType !== 'mouse') return;
              const el = trackRef.current;
              if (!el) return;
              cancelMobileGlide();
              dragStateRef.current = {
                active: true,
                startX: e.clientX,
                startLeft: el.scrollLeft,
                moved: false,
              };
            }}
            onPointerMove={(e) => {
              if (!dragStateRef.current.active || e.pointerType !== 'mouse') return;
              const el = trackRef.current;
              if (!el) return;
              const dx = e.clientX - dragStateRef.current.startX;
              if (Math.abs(dx) > 6) {
                dragStateRef.current.moved = true;
              }
              el.scrollLeft = dragStateRef.current.startLeft - dx;
            }}
            onPointerUp={() => {
              if (!dragStateRef.current.active) return;
              dragStateRef.current.active = false;
              setInteractionTick((t) => t + 1);
              window.setTimeout(() => {
                dragStateRef.current.moved = false;
              }, 80);
            }}
            onPointerCancel={() => {
              dragStateRef.current.active = false;
              dragStateRef.current.moved = false;
            }}
            className="rns-offers-mobile-track"
          >
            {mobileSlides.map(({ offer, realIdx, key }) => {
              const theme = OFFER_THEME_MAP[offer.accentTheme] ?? OFFER_THEME_MAP.ocean;
              const isCopied = copiedId === offer.id;
              const showCode = offer.discountType !== 'perk';
              const isCentered = realIdx === mobileIndex;
              return (
                <article
                  key={key}
                  onClick={() => {
                    if (dragStateRef.current.moved) return;
                    onInspectOffer(offer);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onInspectOffer(offer);
                    }
                  }}
                  className={`rns-media-clip rns-offer-mobile-card ${isCentered ? 'is-centered' : ''}`}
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
                        'linear-gradient(180deg, rgba(23,45,59,0.20) 0%, rgba(23,45,59,0.44) 44%, rgba(23,45,59,0.90) 100%)',
                      pointerEvents: 'none',
                    }}
                  />

                  {/* Top Row: Discount Badge + Promo Code / Tag */}
                  <div className="rns-offer-top-row">
                    <span
                      className="rns-offer-discount-badge"
                      style={{
                        background: theme.badgeBg,
                        color: theme.badgeText,
                      }}
                    >
                      {offer.discountLabel}
                    </span>

                    {showCode ? (
                      <button
                        type="button"
                        onClick={(e) => handleCopy(e, offer)}
                        className="rns-offer-code-pill is-compact"
                        aria-label={`Copy promo code ${offer.code}`}
                      >
                        <span>{offer.code}</span>
                        {isCopied ? <Check size={11} color="#C8F36B" /> : <Copy size={11} />}
                      </button>
                    ) : (
                      <span className="rns-offer-glass-tag">{offer.badge}</span>
                    )}
                  </div>

                  {/* Bottom Row: Headline + Description + Claim Button */}
                  <div className="rns-offer-mobile-bottom">
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <h3 className="rns-offer-mobile-title">{offer.headline}</h3>
                      <p className="rns-offer-mobile-desc">{offer.subheadline}</p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onClaimOffer(offer);
                      }}
                      className="rns-btn rns-btn-primary"
                      style={{
                        minHeight: 36,
                        padding: '0 14px',
                        fontSize: 12.5,
                        flexShrink: 0,
                      }}
                    >
                      <span>{offer.ctaLabel ?? 'Claim Offer'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Mobile Navigation Bar: Prev / Dots / Next */}
          {validOffers.length > 1 && (
            <div className="rns-offers-mobile-controls">
              <button
                type="button"
                aria-label="Previous offer"
                onClick={handleMobilePrev}
                className="rns-btn rns-btn-glass rns-btn-icon rns-offers-mobile-arrow"
              >
                <ChevronLeft size={15} color="#172D3B" />
              </button>

              <div className="rns-offers-dots" role="tablist" aria-label="Offer slides" style={{ marginTop: 0 }}>
                {validOffers.map((offer, idx) => {
                  const active = idx === mobileIndex;
                  return (
                    <button
                      key={offer.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`View offer ${idx + 1}: ${offer.headline}`}
                      onClick={() => handleManualMobileDot(idx)}
                      className={`rns-offers-dot ${active ? 'is-active' : ''}`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                aria-label="Next offer"
                onClick={handleMobileNext}
                className="rns-btn rns-btn-glass rns-btn-icon rns-offers-mobile-arrow"
              >
                <ChevronRight size={15} color="#172D3B" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
