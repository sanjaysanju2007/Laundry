import React, { useMemo, useState } from 'react';
import {
  Bell,
  ChevronDown,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
} from 'lucide-react';
import { SERVICE_CATEGORIES, formatINR } from '../../data/mockData';
import type {
  AppRole,
  CustomerTab,
  LaundryOrder,
  LaundryShop,
  OrderStageIndex,
  PartnerAccount,
  PartnerServiceConfig,
  PartnerTab,
  PromoOffer,
  SavedAddress,
  ServiceCategoryId,
  VaultPerspective,
} from '../../types/rinsely';
import { ORDER_STAGES } from '../../types/rinsely';
import { AquaBackground } from '../ui/AquaBackground';
import { RinselyLogo } from '../ui/GlassPrimitives';
import { ShopCard } from '../ui/ShopCard';
import { OffersPage } from '../customer/OffersPage';
import { OffersSpotlight } from '../customer/OffersSpotlight';
import { HomeInlineSearch } from '../customer/HomeInlineSearch';
import { OrdersScreen } from '../customer/OrdersScreen';
import { ServiceDiscoverySection } from '../customer/ServiceDiscoverySection';
import { FavoritesScreen, ProfileScreen } from '../customer/ProfileScreen';
import {
  PartnerEarningsScreen,
  PartnerOrdersScreen,
  PartnerOverviewScreen,
  PartnerProfileScreen,
  PartnerServicesScreen,
} from '../partner/PartnerViews';

interface DesktopAppProps {
  role: AppRole;
  onRoleChange: (role: AppRole) => void;
  userName: string;
  customerTab: CustomerTab;
  onCustomerTabChange: (tab: CustomerTab) => void;
  partnerTab: PartnerTab;
  onPartnerTabChange: (tab: PartnerTab) => void;
  shops: LaundryShop[];
  favorites: string[];
  onToggleFavorite: (shopId: string) => void;
  onSelectShop: (shop: LaundryShop) => void;
  orders: LaundryOrder[];
  onTrackOrder: (order: LaundryOrder) => void;
  onQuickReorder: (order: LaundryOrder) => void;
  onBookExpress: () => void;
  selectedCategory: ServiceCategoryId | 'all';
  onSelectCategory: (catId: ServiceCategoryId | 'all') => void;
  currentAddress: SavedAddress;
  addresses: SavedAddress[];
  onAddAddress: (addr: SavedAddress) => void;
  onOpenAddressPicker: () => void;
  onOpenNotifications: () => void;
  onOpenVault: (perspective: VaultPerspective) => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  partnerServices: PartnerServiceConfig[];
  onAcceptPartnerOrder: (orderId: string) => void;
  onRejectPartnerOrder: (orderId: string) => void;
  onAdvanceOrderStage: (orderId: string, nextStage: OrderStageIndex) => void;
  onUpdatePartnerService: (id: PartnerServiceConfig['id'], patch: Partial<PartnerServiceConfig>) => void;
  onSwitchToMobilePreview: () => void;
  onReplayOnboarding: () => void;
  offers: PromoOffer[];
  redeemedCodes?: string[];
  onSelectOffer: (offer: PromoOffer) => void;
  onInspectOffer: (offer: PromoOffer) => void;
  onToast?: (msg: string) => void;
  loggedInPartner: PartnerAccount | null;
  onOpenAdminConsole: () => void;
}

export const DesktopApp: React.FC<DesktopAppProps> = ({
  role,
  onRoleChange,
  userName,
  customerTab,
  onCustomerTabChange,
  partnerTab,
  onPartnerTabChange,
  shops,
  favorites,
  onToggleFavorite,
  onSelectShop,
  orders,
  onTrackOrder,
  onQuickReorder,
  onBookExpress: _onBookExpress,
  selectedCategory,
  onSelectCategory,
  currentAddress,
  addresses,
  onAddAddress,
  onOpenAddressPicker,
  onOpenNotifications,
  onOpenVault,
  reducedMotion,
  onToggleReducedMotion,
  partnerServices,
  onAcceptPartnerOrder,
  onRejectPartnerOrder,
  onAdvanceOrderStage,
  onUpdatePartnerService,
  onSwitchToMobilePreview,
  onReplayOnboarding,
  offers,
  redeemedCodes = [],
  onSelectOffer,
  onInspectOffer,
  onToast,
  loggedInPartner,
  onOpenAdminConsole,
}) => {
  const [exploreQuery, setExploreQuery] = useState('');
  const [exploreSort, setExploreSort] = useState<'distance' | 'rating' | 'price'>('distance');
  const [mapShopId, setMapShopId] = useState(shops[0]?.id ?? '');

  const activeOrder = orders.find((o) => o.status === 'active');
  const lastCompleted = orders.find((o) => o.status === 'completed');
  const activeStage = activeOrder ? ORDER_STAGES[activeOrder.stageIndex] : null;
  const activePercent = activeOrder ? Math.round(((activeOrder.stageIndex + 1) / 10) * 100) : 0;

  const selectedCategoryMeta =
    selectedCategory !== 'all'
      ? SERVICE_CATEGORIES.find((c) => c.id === selectedCategory) ?? null
      : null;

  const homeFilteredShops = useMemo(() => {
    if (selectedCategory === 'all') return shops;
    return shops.filter((s) => s.services.includes(selectedCategory));
  }, [shops, selectedCategory]);

  const filteredShops = useMemo(() => {
    const q = exploreQuery.trim().toLowerCase();
    const list = shops.filter((s) => {
      const catOk = selectedCategory === 'all' || s.services.includes(selectedCategory);
      const qOk =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q);
      return catOk && qOk;
    });
    return [...list].sort((a, b) => {
      if (exploreSort === 'distance') return a.distanceKm - b.distanceKm;
      if (exploreSort === 'rating') return b.rating - a.rating;
      return a.startingPrice - b.startingPrice;
    });
  }, [shops, exploreQuery, selectedCategory, exploreSort]);

  const mapShop = filteredShops.find((s) => s.id === mapShopId) ?? filteredShops[0] ?? null;

  const customerNav: { id: CustomerTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'explore', label: 'Explore' },
    { id: 'orders', label: 'Orders' },
    { id: 'favorites', label: 'Favorites' },
    { id: 'profile', label: 'Profile' },
  ];

  const partnerNav: { id: PartnerTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'orders', label: 'Orders' },
    { id: 'services', label: 'Services' },
    { id: 'earnings', label: 'Earnings' },
    { id: 'profile', label: 'Profile' },
  ];

  return (
    <div className={`rns-desktop-root ${reducedMotion ? 'reduced-motion' : ''}`}>
      <AquaBackground variant="desktop" reducedMotion={reducedMotion} />
      {/* Sticky Liquid Glass Desktop Navigation */}
      <header className="rns-desktop-nav">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <RinselyLogo size="sm" />
          {role === 'customer' && (
            <button
              type="button"
              onClick={onOpenAddressPicker}
              className="rns-glass"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '6px 12px',
                borderRadius: 99,
                cursor: 'pointer',
                fontSize: 12.5,
                fontWeight: 600,
                color: 'var(--ink-graphite)',
              }}
            >
              <MapPin size={14} color="#125BCE" />
              <span>{currentAddress.label}</span>
              <ChevronDown size={13} color="var(--ink-muted)" />
            </button>
          )}
        </div>

        {/* Center Navigation Pills */}
        <nav className="rns-desktop-nav-links" aria-label="Desktop Navigation">
          {(role === 'customer' ? customerNav : partnerNav).map((item) => {
            const active =
              role === 'customer' ? customerTab === item.id : partnerTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`rns-desktop-nav-btn ${active ? 'is-active' : ''}`}
                onClick={() =>
                  role === 'customer'
                    ? onCustomerTabChange(item.id as CustomerTab)
                    : onPartnerTabChange(item.id as PartnerTab)
                }
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="rns-btn rns-btn-glass"
            style={{ minHeight: 38, padding: '0 13px', fontSize: 12.5 }}
            onClick={() => onOpenVault(role === 'partner' ? 'partner' : 'customer')}
          >
            <ShieldCheck size={14} color="#125BCE" />
            <span>ClothCare Vault</span>
          </button>

          <button
            type="button"
            className="rns-btn rns-btn-glass"
            style={{ minHeight: 38, padding: '0 13px', fontSize: 12.5 }}
            onClick={onOpenAdminConsole}
          >
            <ShieldCheck size={14} color="#16B8A6" />
            <span>Admin</span>
          </button>

          {role === 'partner' && loggedInPartner?.verificationStatus === 'approved' && (
            <button
              type="button"
              className="rns-btn rns-btn-glass"
              style={{ minHeight: 38, padding: '0 13px', fontSize: 12.5 }}
              onClick={() => onRoleChange('customer')}
            >
              <User size={14} color="#125BCE" />
              <span>Customer Mode</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Notifications"
            className="rns-btn rns-btn-glass rns-btn-icon"
            style={{ width: 38, height: 38, minHeight: 38 }}
          >
            <Bell size={16} />
          </button>

          <button
            type="button"
            onClick={onSwitchToMobilePreview}
            title="Preview Mobile UI Frame"
            className="rns-btn rns-btn-soft"
            style={{ minHeight: 38, padding: '0 12px', fontSize: 12 }}
          >
            <Smartphone size={14} />
            <span>Mobile UI</span>
          </button>
        </div>
      </header>

      {/* Main Desktop Container */}
      <main className="rns-desktop-container">
        {role === 'customer' ? (
          <>
            {/* DESKTOP CUSTOMER HOME */}
            {customerTab === 'home' && (
              <div className="rns-animate-in">
                {/* INLINE SEARCH BAR & LIVE DROPDOWN */}
                <HomeInlineSearch
                  shops={shops}
                  selectedCategory={selectedCategory}
                  onSelectCategory={onSelectCategory}
                  onSelectShop={onSelectShop}
                  onSeeAllResults={(q, cat) => {
                    setExploreQuery(q);
                    onSelectCategory(cat);
                    onCustomerTabChange('explore');
                  }}
                  layout="desktop"
                />

                {/* NEW OFFERS SECTION AT THE VERY TOP */}
                <OffersSpotlight
                  offers={offers}
                  onClaimOffer={onSelectOffer}
                  onInspectOffer={onInspectOffer}
                  onViewAllOffers={() => onCustomerTabChange('offers')}
                  onToast={onToast}
                  layout="desktop"
                  reducedMotion={reducedMotion}
                />

                {activeOrder && activeStage && (
                  <div
                    onClick={() => onTrackOrder(activeOrder)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onTrackOrder(activeOrder);
                      }
                    }}
                    className="rns-glass-prismatic"
                    style={{
                      padding: '14px 18px',
                      borderRadius: 22,
                      marginBottom: 24,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 16,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 800,
                          color: '#FFFFFF',
                          background: 'linear-gradient(135deg, #125BCE 0%, #16B8A6 100%)',
                          padding: '4px 10px',
                          borderRadius: 99,
                        }}
                      >
                        LIVE • {activeOrder.id}
                      </span>
                      <div>
                        <div className="rns-type-card">
                          {activeStage.label} ({activePercent}%)
                        </div>
                        <div className="rns-type-support" style={{ marginTop: 1 }}>
                          {activeOrder.shopName} · ETA {activeOrder.estimatedCompletion}
                        </div>
                      </div>
                    </div>
                    <span className="rns-btn rns-btn-primary" style={{ minHeight: 38, padding: '0 16px', fontSize: 13 }}>
                      Track order
                    </span>
                  </div>
                )}

                {/* Compact 6-Category Visual Service Discovery */}
                <ServiceDiscoverySection
                  shops={shops}
                  selectedCategory={selectedCategory}
                  onSelectCategory={onSelectCategory}
                  layout="desktop"
                  reducedMotion={reducedMotion}
                />

                {/* 12-Col Swiss Grid: Featured Ateliers (8 cols) + Reorder & Vault (4 cols) */}
                <div className="rns-d-grid-12">
                  <div className="rns-d-col-8">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
                      <div>
                        <h2 className="rns-type-section">
                          {selectedCategoryMeta ? `${selectedCategoryMeta.name} ateliers` : 'Fresh care, close by'}
                        </h2>
                        {selectedCategoryMeta && (
                          <p className="rns-type-support" style={{ marginTop: 2, color: '#16B8A6', fontWeight: 600 }}>
                            Showing {homeFilteredShops.length} atelier{homeFilteredShops.length === 1 ? '' : 's'} with live service pricing
                          </p>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {selectedCategory !== 'all' && (
                          <button
                            type="button"
                            onClick={() => onSelectCategory('all')}
                            className="rns-svc-reset-btn"
                          >
                            All Services
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onCustomerTabChange('explore')}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--ocean-deep)',
                            fontSize: 13.5,
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          View all ateliers
                        </button>
                      </div>
                    </div>
                    <div className="rns-d-shops-grid">
                      {homeFilteredShops.map((shop) => (
                        <ShopCard
                          key={shop.id}
                          shop={shop}
                          selectedCategory={selectedCategory}
                          isFavorite={favorites.includes(shop.id)}
                          onToggleFavorite={onToggleFavorite}
                          onSelect={onSelectShop}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="rns-d-col-4" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {lastCompleted && (
                      <div className="rns-card" style={{ padding: 20 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: '#125BCE' }}>
                          <RotateCcw size={14} /> Quick Reorder
                        </div>
                        <h3 className="rns-type-card" style={{ marginTop: 8 }}>{lastCompleted.serviceLabel}</h3>
                        <p className="rns-type-support" style={{ marginTop: 3 }}>
                          {lastCompleted.shopName} · {formatINR(lastCompleted.total)}
                        </p>
                        <button
                          type="button"
                          className="rns-btn rns-btn-primary"
                          style={{ width: '100%', marginTop: 14, minHeight: 40, fontSize: 13 }}
                          onClick={() => onQuickReorder(lastCompleted)}
                        >
                          Reorder
                        </button>
                      </div>
                    )}

                    <div className="rns-glass-prismatic" style={{ padding: 20, borderRadius: 26 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <ShieldCheck size={18} color="#125BCE" />
                        <span className="rns-type-card">ClothCare Vault</span>
                      </div>
                      <p className="rns-type-support" style={{ marginTop: 6 }}>
                        Timestamped before &amp; after garment photography and evidence-based protection.
                      </p>
                      <button
                        type="button"
                        className="rns-btn rns-btn-glass"
                        style={{ width: '100%', marginTop: 14, minHeight: 40, fontSize: 13 }}
                        onClick={() => onOpenVault('customer')}
                      >
                        Open Vault
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {customerTab === 'offers' && (
              <OffersPage
                offers={offers}
                redeemedCodes={redeemedCodes}
                onBackHome={() => onCustomerTabChange('home')}
                onClaimOffer={onSelectOffer}
                onInspectOffer={onInspectOffer}
                onToast={onToast}
                layout="desktop"
                reducedMotion={reducedMotion}
              />
            )}

            {/* DESKTOP EXPLORE (Split Grid + Live Map) */}
            {customerTab === 'explore' && (
              <div className="rns-animate-in">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20, gap: 16, flexWrap: 'wrap' }}>
                  <div>
                    <h1 className="rns-type-page">Fresh care, close by</h1>
                    <p className="rns-type-support" style={{ marginTop: 4 }}>
                      {filteredShops.length} trusted ateliers near Indiranagar
                    </p>
                  </div>
                  <div style={{ position: 'relative', width: 340, maxWidth: '100%' }}>
                    <Search
                      size={16}
                      color="#125BCE"
                      style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
                    />
                    <input
                      className="rns-input"
                      value={exploreQuery}
                      onChange={(e) => setExploreQuery(e.target.value)}
                      placeholder="Search shop name or service…"
                      style={{ paddingLeft: 40, borderRadius: 99 }}
                    />
                  </div>
                </div>

                {/* Filter & Sort Strip */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => onSelectCategory('all')}
                      className="rns-btn"
                      style={{
                        minHeight: 36,
                        padding: '0 14px',
                        fontSize: 12.5,
                        borderRadius: 99,
                        background: selectedCategory === 'all' ? '#125BCE' : '#FFFFFF',
                        color: selectedCategory === 'all' ? '#FFFFFF' : 'var(--ink-secondary)',
                      }}
                    >
                      All Services
                    </button>
                    {SERVICE_CATEGORIES.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => onSelectCategory(c.id)}
                        className="rns-btn"
                        style={{
                          minHeight: 36,
                          padding: '0 14px',
                          fontSize: 12.5,
                          borderRadius: 99,
                          background: selectedCategory === c.id ? '#125BCE' : '#FFFFFF',
                          color: selectedCategory === c.id ? '#FFFFFF' : 'var(--ink-secondary)',
                        }}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: 6 }}>
                    {(['distance', 'rating', 'price'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setExploreSort(s)}
                        className="rns-btn rns-btn-soft"
                        style={{
                          minHeight: 34,
                          padding: '0 12px',
                          fontSize: 12,
                          background: exploreSort === s ? 'var(--accent-blue-soft)' : '#FFFFFF',
                          color: exploreSort === s ? '#125BCE' : 'var(--ink-muted)',
                        }}
                      >
                        Sort: {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rns-d-grid-12">
                  <div className="rns-d-col-7 rns-d-shops-grid">
                    {filteredShops.map((shop) => (
                      <ShopCard
                        key={shop.id}
                        shop={shop}
                        selectedCategory={selectedCategory}
                        isFavorite={favorites.includes(shop.id)}
                        onToggleFavorite={onToggleFavorite}
                        onSelect={onSelectShop}
                      />
                    ))}
                  </div>

                  {/* Sticky Map Inspector */}
                  <div className="rns-d-col-5">
                    <div
                      className="rns-card"
                      style={{
                        position: 'relative',
                        height: 400,
                        overflow: 'hidden',
                        background: 'radial-gradient(circle at 50% 45%, rgba(113,223,208,0.25) 0%, rgba(230,239,239,0.85) 100%)',
                        marginBottom: 14,
                      }}
                    >
                      <svg width="100%" height="100%" viewBox="0 0 400 360" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, opacity: 0.7 }}>
                        <path d="M0 90 Q 180 75 400 110" stroke="#FFFFFF" strokeWidth="8" fill="none" />
                        <path d="M0 210 Q 220 230 400 185" stroke="#FFFFFF" strokeWidth="6" fill="none" />
                        <path d="M115 0 Q 130 180 95 360" stroke="#FFFFFF" strokeWidth="7" fill="none" />
                        <path d="M275 0 Q 250 180 295 360" stroke="#FFFFFF" strokeWidth="9" fill="none" />
                      </svg>
                      {filteredShops.map((shop) => {
                        const selected = mapShop?.id === shop.id;
                        return (
                          <button
                            key={shop.id}
                            type="button"
                            onClick={() => setMapShopId(shop.id)}
                            style={{
                              position: 'absolute',
                              left: `${shop.mapPos.x}%`,
                              top: `${shop.mapPos.y}%`,
                              transform: `translate(-50%, -50%) scale(${selected ? 1.08 : 1})`,
                              border: selected ? '1.5px solid #125BCE' : '1px solid #fff',
                              background: selected ? 'linear-gradient(135deg, #125BCE 0%, #2878F0 100%)' : '#fff',
                              color: selected ? '#fff' : '#172D3B',
                              borderRadius: 99,
                              padding: '6px 12px',
                              fontSize: 12,
                              fontWeight: 700,
                              cursor: 'pointer',
                              boxShadow: 'var(--shadow-float)',
                            }}
                          >
                            {formatINR(shop.startingPrice)}
                          </button>
                        );
                      })}
                    </div>
                    {mapShop && (
                      <div className="rns-card" style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
                        <img src={mapShop.image} alt={mapShop.name} style={{ width: 64, height: 64, borderRadius: 16, objectFit: 'cover' }} />
                        <div style={{ flex: 1 }}>
                          <div className="rns-type-card">{mapShop.name}</div>
                          <div className="rns-type-support">
                            {mapShop.rating} ★ · {mapShop.distanceKm} km away
                          </div>
                        </div>
                        <button
                          type="button"
                          className="rns-btn rns-btn-primary"
                          style={{ minHeight: 38, padding: '0 14px', fontSize: 12.5 }}
                          onClick={() => onSelectShop(mapShop)}
                        >
                          View shop
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {customerTab === 'orders' && (
              <div style={{ maxWidth: 880, margin: '0 auto' }}>
                <OrdersScreen orders={orders} onTrackOrder={onTrackOrder} onReorder={onQuickReorder} />
              </div>
            )}

            {customerTab === 'favorites' && (
              <FavoritesScreen
                shops={shops}
                favorites={favorites}
                onToggleFavorite={onToggleFavorite}
                onSelectShop={onSelectShop}
              />
            )}

            {customerTab === 'profile' && (
              <div style={{ maxWidth: 760, margin: '0 auto' }}>
                <ProfileScreen
                  userName={userName}
                  addresses={addresses}
                  onAddAddress={onAddAddress}
                  reducedMotion={reducedMotion}
                  onToggleReducedMotion={onToggleReducedMotion}
                  onOpenFavorites={() => onCustomerTabChange('favorites')}
                  onOpenVault={() => onOpenVault('customer')}
                />
                <div style={{ marginTop: 12, textAlign: 'center' }}>
                  <button
                    type="button"
                    className="rns-btn rns-btn-soft"
                    style={{ fontSize: 12.5 }}
                    onClick={onReplayOnboarding}
                  >
                    <Sparkles size={14} /> Replay Onboarding
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          /* DESKTOP PARTNER CONSOLE */
          <div style={{ maxWidth: 1060, margin: '0 auto' }}>
            {partnerTab === 'overview' && (
              <PartnerOverviewScreen
                orders={orders}
                onGoToOrders={() => onPartnerTabChange('orders')}
                onAcceptOrder={onAcceptPartnerOrder}
                onAdvanceOrder={onAdvanceOrderStage}
                onOpenVault={() => onOpenVault('partner')}
              />
            )}
            {partnerTab === 'orders' && (
              <PartnerOrdersScreen
                orders={orders}
                onAcceptOrder={onAcceptPartnerOrder}
                onRejectOrder={onRejectPartnerOrder}
                onAdvanceOrder={onAdvanceOrderStage}
              />
            )}
            {partnerTab === 'services' && (
              <PartnerServicesScreen
                services={partnerServices}
                onUpdateService={onUpdatePartnerService}
              />
            )}
            {partnerTab === 'earnings' && <PartnerEarningsScreen orders={orders} />}
            {partnerTab === 'profile' && (
              <PartnerProfileScreen
                onSwitchToCustomer={() => {
                  onRoleChange('customer');
                  onCustomerTabChange('home');
                }}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
};
