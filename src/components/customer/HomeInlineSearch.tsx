import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  MapPin,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { SERVICE_CATEGORIES, formatINR } from '../../data/mockData';
import type { LaundryShop, ServiceCategoryId } from '../../types/rinsely';
import { useOverlayRegistration } from '../../context/overlayHooks';

const RECENT_SEARCHES_KEY = 'rinsely_recent_searches_v1';

interface HomeInlineSearchProps {
  shops: LaundryShop[];
  selectedCategory: ServiceCategoryId | 'all';
  onSelectCategory: (catId: ServiceCategoryId | 'all') => void;
  onSelectShop: (shop: LaundryShop) => void;
  onSeeAllResults: (query: string, category: ServiceCategoryId | 'all') => void;
  layout?: 'mobile' | 'desktop';
}

interface SearchServiceMatch {
  id: ServiceCategoryId;
  name: string;
  image: string;
  shortDesc: string;
  startingPrice: number | null;
  unit: string;
  shopCount: number;
}

export const HomeInlineSearch: React.FC<HomeInlineSearchProps> = ({
  shops,
  selectedCategory,
  onSelectCategory,
  onSelectShop,
  onSeeAllResults,
  layout = 'mobile',
}) => {
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [settledQuery, setSettledQuery] = useState('');
  const [activeServiceFilter, setActiveServiceFilter] = useState<ServiceCategoryId | 'all'>('all');
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_SEARCHES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.filter((x) => typeof x === 'string').slice(0, 4);
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [panelMaxHeight, setPanelMaxHeight] = useState<number>(420);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const collapseSearch = () => {
    setExpanded(false);
    inputRef.current?.blur();
  };

  // Register expanded inline search with global overlay stack for Back/Escape & bottom-nav hiding
  useOverlayRegistration('home-inline-search', expanded, collapseSearch, {
    closeOnEscape: true,
    hideBottomNav: layout === 'mobile',
    hideBookingBar: false,
  });

  // Keyboard-aware max-height calculation via visualViewport
  useEffect(() => {
    if (!expanded) return;

    const updateBounds = () => {
      const vvHeight = window.visualViewport?.height ?? window.innerHeight;
      const rect = containerRef.current?.getBoundingClientRect();
      const topY = rect ? rect.bottom : 140;
      const available = Math.max(200, Math.floor(vvHeight - topY - 20));
      setPanelMaxHeight(Math.min(500, available));
    };

    // Scroll search bar smoothly into view on mobile so keyboard has maximum room below
    if (layout === 'mobile') {
      containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    updateBounds();

    const vv = window.visualViewport;
    vv?.addEventListener('resize', updateBounds);
    vv?.addEventListener('scroll', updateBounds);
    window.addEventListener('resize', updateBounds);
    return () => {
      vv?.removeEventListener('resize', updateBounds);
      vv?.removeEventListener('scroll', updateBounds);
      window.removeEventListener('resize', updateBounds);
    };
  }, [expanded, layout]);

  // Brief reactive search feedback while typing (purely async timer to avoid synchronous effect setState)
  useEffect(() => {
    if (!expanded) return;
    const timer = window.setTimeout(() => setSettledQuery(query), 120);
    return () => window.clearTimeout(timer);
  }, [query, expanded]);

  const isSearching = expanded && query.trim().length > 0 && query !== settledQuery;

  const persistRecentSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 4);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Derive real service starting prices & shop counts
  const serviceMatches = useMemo<SearchServiceMatch[]>(() => {
    const q = query.trim().toLowerCase();
    return SERVICE_CATEGORIES.map((cat) => {
      const matchingShops = shops.filter((s) => s.services.includes(cat.id));
      const prices = shops.flatMap((s) =>
        s.priceList.filter((p) => p.categoryId === cat.id).map((p) => p.price)
      );
      const minPrice = prices.length > 0 ? Math.min(...prices) : null;
      return {
        id: cat.id,
        name: cat.name,
        image: cat.image,
        shortDesc: cat.shortDesc,
        startingPrice: minPrice,
        unit: cat.unit.replace(/^per\s+/i, ''),
        shopCount: matchingShops.length,
      };
    }).filter((svc) => {
      if (svc.shopCount === 0) return false;
      if (!q) return true;
      return (
        svc.name.toLowerCase().includes(q) ||
        svc.shortDesc.toLowerCase().includes(q)
      );
    });
  }, [shops, query]);

  const shopMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const effectiveFilter = activeServiceFilter !== 'all' ? activeServiceFilter : 'all';

    return shops
      .filter((shop) => {
        if (effectiveFilter !== 'all' && !shop.services.includes(effectiveFilter)) {
          return false;
        }
        if (!q) return true;

        const nameHit = shop.name.toLowerCase().includes(q);
        const addrHit = shop.address.toLowerCase().includes(q);
        const tagHit = shop.tagline.toLowerCase().includes(q);
        const itemHit = shop.priceList.some((item) => item.name.toLowerCase().includes(q));
        const svcHit = shop.services.some((catId) => {
          const cat = SERVICE_CATEGORIES.find((c) => c.id === catId);
          return cat?.name.toLowerCase().includes(q);
        });
        return nameHit || addrHit || tagHit || itemHit || svcHit;
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [shops, query, activeServiceFilter]);

  const quickSuggestions: { id: string; label: string; category: ServiceCategoryId | 'all'; queryText: string }[] = [
    { id: 'qs-wf', label: 'Wash & Fold', category: 'wash-fold', queryText: 'Wash & Fold' },
    { id: 'qs-dc', label: 'Dry Cleaning', category: 'dry-clean', queryText: 'Dry Cleaning' },
    { id: 'qs-sc', label: 'Shoe Cleaning', category: 'shoe-care', queryText: 'Shoe Care' },
  ];

  const handleOpenSearch = () => {
    setExpanded(true);
    setActiveServiceFilter(selectedCategory);
    window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
  };

  const handleSelectShopResult = (shop: LaundryShop) => {
    persistRecentSearch(query.trim() || shop.name);
    collapseSearch();
    onSelectShop(shop);
  };

  const handleSelectServiceResult = (catId: ServiceCategoryId, label: string) => {
    setActiveServiceFilter(catId);
    onSelectCategory(catId);
    setQuery(label);
    persistRecentSearch(label);
  };

  const handleClear = () => {
    setQuery('');
    setActiveServiceFilter('all');
    inputRef.current?.focus();
  };

  const handleSeeAll = () => {
    if (query.trim()) {
      persistRecentSearch(query.trim());
    }
    const targetCat = activeServiceFilter !== 'all' ? activeServiceFilter : selectedCategory;
    collapseSearch();
    onSeeAllResults(query.trim(), targetCat);
  };

  const hasQueryOrFilter = query.trim().length > 0 || activeServiceFilter !== 'all';
  const totalMatches = shopMatches.length + (activeServiceFilter === 'all' ? serviceMatches.length : 0);

  return (
    <div
      ref={containerRef}
      className={`rns-home-search-anchor ${expanded ? 'is-expanded' : ''}`}
      style={{ position: 'relative', marginBottom: layout === 'desktop' ? 22 : 18, zIndex: expanded ? 1050 : 20 }}
    >
      {/* Dimming backdrop behind expanded inline search */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={collapseSearch}
            className="rns-home-search-backdrop"
          />
        )}
      </AnimatePresence>

      {/* Search Input Pill (Collapsed vs Smoothly Expanded Liquid Glass) */}
      <motion.div
        layout
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className={`rns-lg-search rns-home-search-bar ${expanded ? 'is-focused is-expanded' : ''}`}
      >
        {expanded ? (
          <button
            type="button"
            onClick={collapseSearch}
            aria-label="Close search"
            className="rns-home-search-back"
          >
            <ArrowLeft size={17} strokeWidth={2.3} />
          </button>
        ) : (
          <span className="rns-lg-search-icon" aria-hidden="true">
            <Search size={17} strokeWidth={2.2} />
          </span>
        )}

        <input
          ref={inputRef}
          type="search"
          value={query}
          onFocus={handleOpenSearch}
          onClick={() => {
            if (!expanded) handleOpenSearch();
          }}
          onChange={(e) => {
            if (!expanded) setExpanded(true);
            setQuery(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (shopMatches.length === 1 && serviceMatches.length === 0) {
                handleSelectShopResult(shopMatches[0]);
              } else {
                handleSeeAll();
              }
            }
          }}
          placeholder="Search shops or services..."
          aria-label="Search shops or services"
          className="rns-lg-search-input"
        />

        {expanded && (query.length > 0 || activeServiceFilter !== 'all') && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="rns-lg-search-clear"
          >
            <X size={14} strokeWidth={2.5} />
          </button>
        )}

        {!expanded && (
          <button
            type="button"
            onClick={handleOpenSearch}
            className="rns-home-search-chip"
          >
            Search
          </button>
        )}

        {expanded && <span className="rns-lg-search-rim" aria-hidden="true" />}
      </motion.div>

      {/* Inline Expanded Suggestions & Live Results Panel */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            role="region"
            aria-label="Search suggestions and results"
            initial={{ opacity: 0, y: -8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.985 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="rns-home-search-panel"
            style={{ maxHeight: panelMaxHeight }}
          >
            <div className="rns-home-search-scroll">
              {/* Active Service Filter Pill inside Search */}
              {activeServiceFilter !== 'all' && (
                <div className="rns-home-search-filter-bar">
                  <span style={{ fontSize: 12, color: '#3E5463', fontWeight: 600 }}>
                    Service:{' '}
                    <strong style={{ color: '#125BCE' }}>
                      {SERVICE_CATEGORIES.find((c) => c.id === activeServiceFilter)?.name}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveServiceFilter('all')}
                    className="rns-svc-reset-btn"
                  >
                    Clear filter
                  </button>
                </div>
              )}

              {/* Quick Suggestions & Recent Searches (shown when browsing or before typing) */}
              {!query.trim() && (
                <div style={{ marginBottom: 14 }}>
                  {recentSearches.length > 0 && (
                    <div style={{ marginBottom: 12 }}>
                      <div className="rns-home-search-section-label">
                        <span>Recent searches</span>
                        <button
                          type="button"
                          onClick={() => {
                            setRecentSearches([]);
                            try {
                              localStorage.removeItem(RECENT_SEARCHES_KEY);
                            } catch {
                              // ignore
                            }
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            fontSize: 11,
                            fontWeight: 600,
                            color: '#5F7584',
                            cursor: 'pointer',
                          }}
                        >
                          Clear
                        </button>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {recentSearches.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => setQuery(term)}
                            className="rns-home-suggestion-pill"
                          >
                            <Clock size={12} color="#5F7584" />
                            <span>{term}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="rns-home-search-section-label">
                    <span>Popular services</span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                    {quickSuggestions.map((sug) => {
                      const active = activeServiceFilter === sug.category;
                      return (
                        <button
                          key={sug.id}
                          type="button"
                          onClick={() =>
                            sug.category !== 'all' &&
                            handleSelectServiceResult(sug.category, sug.queryText)
                          }
                          className={`rns-home-suggestion-pill ${active ? 'is-active' : ''}`}
                        >
                          <Sparkles size={12} color={active ? '#FFFFFF' : '#125BCE'} />
                          <span>{sug.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Loading Micro-State */}
              {isSearching && (
                <div
                  role="status"
                  style={{
                    padding: '8px 4px',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#125BCE',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Sparkles size={13} />
                  <span>Finding matching shops and services…</span>
                </div>
              )}

              {/* Matching Services */}
              {!isSearching && query.trim().length > 0 && activeServiceFilter === 'all' && serviceMatches.length > 0 && (
                <div style={{ marginBottom: 14 }}>
                  <div className="rns-home-search-section-label">
                    <span>Services</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {serviceMatches.slice(0, 3).map((svc) => (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => handleSelectServiceResult(svc.id, svc.name)}
                        className="rns-home-result-card"
                      >
                        <img src={svc.image} alt={svc.name} className="rns-home-result-thumb" />
                        <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                          <div className="rns-home-result-title">{svc.name}</div>
                          <div className="rns-home-result-sub">
                            {svc.shopCount} nearby atelier{svc.shopCount === 1 ? '' : 's'}
                            {svc.startingPrice !== null
                              ? ` · From ${formatINR(svc.startingPrice)}/${svc.unit}`
                              : ''}
                          </div>
                        </div>
                        <span className="rns-home-result-tag">Service</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Matching / Nearby Shops */}
              {!isSearching && shopMatches.length > 0 && (
                <div>
                  <div className="rns-home-search-section-label">
                    <span>{hasQueryOrFilter ? 'Matching laundry shops' : 'Nearby laundry shops'}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {shopMatches.map((shop) => {
                      const matchedCatPrice =
                        activeServiceFilter !== 'all'
                          ? shop.priceList.filter((p) => p.categoryId === activeServiceFilter)
                          : [];
                      const displayStartPrice =
                        matchedCatPrice.length > 0
                          ? Math.min(...matchedCatPrice.map((p) => p.price))
                          : shop.startingPrice;

                      return (
                        <button
                          key={shop.id}
                          type="button"
                          onClick={() => handleSelectShopResult(shop)}
                          className="rns-home-result-card"
                        >
                          <img src={shop.image} alt={shop.name} className="rns-home-result-thumb" />
                          <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                              <span className="rns-home-result-title">{shop.name}</span>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11.5, fontWeight: 700, color: '#172D3B', flexShrink: 0 }}>
                                <Star size={11} fill="#F59E0B" color="#F59E0B" />
                                {shop.rating.toFixed(1)}
                              </span>
                            </div>

                            <div className="rns-home-result-sub">
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                                <MapPin size={11} color="#125BCE" />
                                {shop.distanceKm} km
                              </span>
                              <span>·</span>
                              <span>From {formatINR(displayStartPrice)}</span>
                              <span>·</span>
                              <span style={{ color: '#16B8A6', fontWeight: 600 }}>
                                {shop.expressAvailable ? 'Express' : shop.pickupAvailable ? 'Pickup' : shop.openHours}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Empty State */}
              {!isSearching && totalMatches === 0 && (
                <div style={{ padding: '20px 10px', textAlign: 'center' }}>
                  <div style={{ fontSize: 14.5, fontWeight: 700, color: '#172D3B' }}>
                    No matching shops or services
                  </div>
                  <p style={{ fontSize: 12.5, color: '#5F7584', marginTop: 4 }}>
                    Try searching a neighborhood, garment item, or clear your filter.
                  </p>
                  <button
                    type="button"
                    onClick={handleClear}
                    className="rns-btn rns-btn-glass"
                    style={{ marginTop: 12, minHeight: 36, padding: '0 16px', fontSize: 12.5 }}
                  >
                    Clear search
                  </button>
                </div>
              )}
            </div>

            {/* Sticky Bottom "See all results" CTA — ONLY path that navigates to Explore */}
            <div className="rns-home-search-footer">
              <button
                type="button"
                onClick={handleSeeAll}
                className="rns-btn rns-btn-primary"
                style={{ width: '100%', minHeight: 42, fontSize: 13.5 }}
              >
                <span>
                  {query.trim()
                    ? `See all results for "${query.trim()}"`
                    : 'See all results'}
                </span>
                <ArrowRight size={15} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
