import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Bell, Maximize2, RotateCcw, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';
import {
  INITIAL_ADDRESSES,
  INITIAL_OFFERS,
  INITIAL_ORDERS,
  INITIAL_PARTNER_ACCOUNTS,
  INITIAL_PARTNER_SERVICES,
  SHOPS,
} from './data/mockData';
import { INITIAL_GARMENT_RECORDS } from './data/vaultMockData';
import type {
  AppRole,
  CustomerTab,
  GarmentRecord,
  LaundryOrder,
  LaundryShop,
  OnboardingStep,
  OrderStageIndex,
  PartnerAccount,
  PartnerServiceConfig,
  PartnerTab,
  PartnerVerificationStatus,
  PromoOffer,
  SavedAddress,
  ServiceCategoryId,
  VaultPerspective,
} from './types/rinsely';
import { AdminConsoleModal } from './components/admin/AdminConsoleModal';
import { OverlayProvider } from './context/OverlayContext';
import { AnimatedPageTransition } from './components/ui/AnimatedPageTransition';
import { AquaBackground } from './components/ui/AquaBackground';
import { BottomSheet, RinselyLogo } from './components/ui/GlassPrimitives';
import { LiquidGlassNavigation } from './components/ui/LiquidGlassNavigation';
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';
import { HomeScreen } from './components/customer/HomeScreen';
import { ExploreScreen } from './components/customer/ExploreScreen';
import { OffersPage } from './components/customer/OffersPage';
import { OfferDetailModal } from './components/customer/OfferDetailModal';
import { copyCodeToClipboard } from './components/customer/offerTheme';
import { evaluateOfferEligibility } from './utils/authCrypto';
import { ShopDetailsSheet } from './components/customer/ShopDetailsSheet';
import { BookingCheckoutFlow } from './components/customer/BookingCheckoutFlow';
import { OrderTrackingSheet } from './components/customer/OrderTrackingSheet';
import { OrdersScreen } from './components/customer/OrdersScreen';
import { FavoritesScreen, ProfileScreen } from './components/customer/ProfileScreen';
import {
  PartnerEarningsScreen,
  PartnerOrdersScreen,
  PartnerOverviewScreen,
  PartnerProfileScreen,
  PartnerServicesScreen,
} from './components/partner/PartnerViews';
import { ClothCareVault } from './components/vault/ClothCareVault';
import { DesktopApp } from './components/desktop/DesktopApp';

function useIsDesktop(minWidth = 768) {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(`(min-width: ${minWidth}px)`).matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${minWidth}px)`);
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [minWidth]);
  return matches;
}

export function App() {
  const isDesktopViewport = useIsDesktop(768);
  const [forceMobilePreview, setForceMobilePreview] = useState(false);

  const [onboardingStep, setOnboardingStep] = useState<OnboardingStep>('welcome');
  const [role, setRole] = useState<AppRole>('customer');
  const [userName, setUserName] = useState('Aarav Kapoor');

  const [customerTab, setCustomerTab] = useState<CustomerTab>('home');
  const [partnerTab, setPartnerTab] = useState<PartnerTab>('overview');

  const [expandedLayout, setExpandedLayout] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [addresses, setAddresses] = useState<SavedAddress[]>(INITIAL_ADDRESSES);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(INITIAL_ADDRESSES[0].id);
  const [favorites, setFavorites] = useState<string[]>(['shop-atelier-blanc', 'shop-sole-sanctuary']);
  const [orders, setOrders] = useState<LaundryOrder[]>(INITIAL_ORDERS);
  const [partnerServices, setPartnerServices] = useState<PartnerServiceConfig[]>(
    INITIAL_PARTNER_SERVICES
  );

  // Explore filter handoff
  const [exploreQuery, setExploreQuery] = useState('');
  const [exploreCategory, setExploreCategory] = useState<ServiceCategoryId | 'all'>('all');

  // Active modals & sheets
  const [activeShop, setActiveShop] = useState<LaundryShop | null>(null);
  const [bookingContext, setBookingContext] = useState<{
    shop: LaundryShop;
    category: ServiceCategoryId;
    offer?: PromoOffer | null;
  } | null>(null);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [showAddressSheet, setShowAddressSheet] = useState(false);
  const [showNotifSheet, setShowNotifSheet] = useState(false);
  const [garmentRecords, setGarmentRecords] = useState<GarmentRecord[]>(INITIAL_GARMENT_RECORDS);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [vaultPerspective, setVaultPerspective] = useState<VaultPerspective>('customer');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [partnerAccounts, setPartnerAccounts] = useState<PartnerAccount[]>(() => {
    try {
      const saved = localStorage.getItem('rinsely_partner_accounts_v1');
      if (saved) return JSON.parse(saved) as PartnerAccount[];
    } catch {
      // ignore storage errors
    }
    return INITIAL_PARTNER_ACCOUNTS;
  });
  const [loggedInPartner, setLoggedInPartner] = useState<PartnerAccount | null>(null);
  const [offers, setOffers] = useState<PromoOffer[]>(() => {
    try {
      const saved = localStorage.getItem('rinsely_offers_v2');
      if (saved) return JSON.parse(saved) as PromoOffer[];
    } catch {
      // ignore storage errors
    }
    return INITIAL_OFFERS;
  });
  const [activeOffer, setActiveOffer] = useState<PromoOffer | null>(null);
  const [inspectedOffer, setInspectedOffer] = useState<PromoOffer | null>(null);
  const [redeemedCodes, setRedeemedCodes] = useState<string[]>([]);
  const [adminOpen, setAdminOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('rinsely_partner_accounts_v1', JSON.stringify(partnerAccounts));
    } catch {
      // ignore storage errors
    }
  }, [partnerAccounts]);

  useEffect(() => {
    try {
      localStorage.setItem('rinsely_offers_v2', JSON.stringify(offers));
    } catch {
      // ignore storage errors
    }
  }, [offers]);

  const openVault = (perspective: VaultPerspective) => {
    setVaultPerspective(perspective);
    setVaultOpen(true);
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const currentAddress = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId) ?? addresses[0],
    [addresses, selectedAddressId]
  );

  const activeOrder = useMemo(
    () => orders.find((o) => o.status === 'active'),
    [orders]
  );

  const lastCompletedOrder = useMemo(
    () => orders.find((o) => o.status === 'completed'),
    [orders]
  );

  const trackingOrder = useMemo(
    () => orders.find((o) => o.id === trackingOrderId) ?? null,
    [orders, trackingOrderId]
  );

  const toggleFavorite = (shopId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(shopId);
      showToast(exists ? 'Removed from Favorites' : 'Saved to Favorites');
      return exists ? prev.filter((id) => id !== shopId) : [...prev, shopId];
    });
  };

  const handleOrderCreated = (newOrder: LaundryOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    if (activeOffer && (newOrder.discount > 0 || activeOffer.freePickupPerk)) {
      setRedeemedCodes((prev) =>
        prev.includes(activeOffer.code) ? prev : [...prev, activeOffer.code]
      );
    }
    showToast(`Order ${newOrder.id} scheduled!`);
  };

  const handleAdvanceOrderStage = (orderId: string, nextStage: OrderStageIndex) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              stageIndex: nextStage,
              status: nextStage === 9 ? 'completed' : o.status,
              estimatedCompletion: nextStage === 9 ? 'Delivered just now' : o.estimatedCompletion,
            }
          : o
      )
    );
    showToast(nextStage === 9 ? `Order ${orderId} delivered!` : `Order ${orderId} updated to stage ${nextStage + 1}/10`);
  };

  const handleAcceptPartnerOrder = (orderId: string) => {
    handleAdvanceOrderStage(orderId, 1);
  };

  const handleRejectPartnerOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status: 'cancelled', estimatedCompletion: 'Cancelled' } : o
      )
    );
  };

  const handleQuickReorder = (order: LaundryOrder) => {
    const shop = SHOPS.find((s) => s.id === order.shopId) ?? SHOPS[0];
    setBookingContext({ shop, category: order.serviceCategory });
  };

  const handleUpdatePartnerService = (
    id: PartnerServiceConfig['id'],
    patch: Partial<PartnerServiceConfig>
  ) => {
    setPartnerServices((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const handleRegisterPartner = (account: PartnerAccount) => {
    setPartnerAccounts((prev) => [account, ...prev]);
  };

  const handlePartnerAuthenticated = (account: PartnerAccount) => {
    if (account.verificationStatus !== 'approved') {
      showToast('Partner account is pending admin approval.');
      return;
    }
    setLoggedInPartner(account);
    setUserName(account.ownerName);
    setRole('partner');
    setPartnerTab('overview');
    setOnboardingStep('ready');
    showToast(`Welcome back, ${account.shopName}`);
  };

  const handleUpdatePartnerStatus = (
    partnerId: string,
    status: PartnerVerificationStatus,
    rejectionReason?: string
  ) => {
    setPartnerAccounts((prev) =>
      prev.map((p) =>
        p.id === partnerId
          ? {
              ...p,
              verificationStatus: status,
              rejectionReason: status === 'rejected' ? rejectionReason : undefined,
              reviewedAt: new Date().toISOString(),
            }
          : p
      )
    );
  };

  const handleSaveOffer = (offer: PromoOffer) => {
    setOffers((prev) => {
      const exists = prev.some((o) => o.id === offer.id);
      return exists ? prev.map((o) => (o.id === offer.id ? offer : o)) : [offer, ...prev];
    });
  };

  const handleDeleteOffer = (offerId: string) => {
    setOffers((prev) => prev.filter((o) => o.id !== offerId));
    showToast('Offer removed');
  };

  const handleSelectOffer = (offer: PromoOffer) => {
    const eligibility = evaluateOfferEligibility(offer, { redeemedCodes });
    if (!eligibility.eligible) {
      showToast(eligibility.reason ?? 'Offer is not currently available.');
      return;
    }

    setInspectedOffer(null);
    setActiveOffer(offer);
    void copyCodeToClipboard(offer.code);

    const targetCategory = offer.targetCategory ?? 'wash-fold';
    const matchingShop =
      SHOPS.find((s) => s.services.includes(targetCategory)) ?? SHOPS[0];

    if (offer.actionType === 'explore-deals') {
      setExploreQuery('');
      setExploreCategory(offer.targetCategory ?? 'all');
      setCustomerTab('explore');
      showToast(`Code ${offer.code} copied & ready at checkout`);
      return;
    }

    setBookingContext({
      shop: matchingShop,
      category: targetCategory,
      offer,
    });
    showToast(`Offer ${offer.code} claimed & applied!`);
  };

  const activeOrderCount = orders.filter((o) => o.status === 'active').length;
  const pendingPartnerCount = orders.filter((o) => o.status === 'active' && o.stageIndex === 0).length;

  const showDesktopExperience =
    isDesktopViewport && !forceMobilePreview && onboardingStep === 'ready';

  return (
    <OverlayProvider>
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      {showDesktopExperience ? (
        <DesktopApp
          role={role}
          onRoleChange={setRole}
          userName={userName}
          customerTab={customerTab}
          onCustomerTabChange={setCustomerTab}
          partnerTab={partnerTab}
          onPartnerTabChange={setPartnerTab}
          shops={SHOPS}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
          onSelectShop={(shop) => setActiveShop(shop)}
          orders={orders}
          onTrackOrder={(order) => setTrackingOrderId(order.id)}
          onQuickReorder={handleQuickReorder}
          onBookExpress={() => setBookingContext({ shop: SHOPS[0], category: 'dry-clean' })}
          selectedCategory={exploreCategory}
          onSelectCategory={(catId) => {
            setExploreCategory(catId);
          }}
          currentAddress={currentAddress}
          addresses={addresses}
          onAddAddress={(addr) => {
            setAddresses((prev) => [...prev, addr]);
            setSelectedAddressId(addr.id);
          }}
          onOpenAddressPicker={() => setShowAddressSheet(true)}
          onOpenNotifications={() => setShowNotifSheet(true)}
          onOpenVault={openVault}
          reducedMotion={reducedMotion}
          onToggleReducedMotion={() => setReducedMotion(!reducedMotion)}
          partnerServices={partnerServices}
          onAcceptPartnerOrder={handleAcceptPartnerOrder}
          onRejectPartnerOrder={handleRejectPartnerOrder}
          onAdvanceOrderStage={handleAdvanceOrderStage}
          onUpdatePartnerService={handleUpdatePartnerService}
          onSwitchToMobilePreview={() => setForceMobilePreview(true)}
          onReplayOnboarding={() => {
            setLoggedInPartner(null);
            setRole('customer');
            setOnboardingStep('welcome');
          }}
          offers={offers}
          redeemedCodes={redeemedCodes}
          onSelectOffer={handleSelectOffer}
          onInspectOffer={(offer) => setInspectedOffer(offer)}
          onToast={showToast}
          loggedInPartner={loggedInPartner}
          onOpenAdminConsole={() => setAdminOpen(true)}
        />
      ) : (
      <div className={`rns-stage ${reducedMotion ? 'reduced-motion' : ''}`}>
      <AquaBackground variant="mobile" reducedMotion={reducedMotion} />
      {/* Desktop Studio Controls (Hidden on Mobile) */}
      <div className="rns-topbar-studio">
        <RinselyLogo size="sm" showTagline />

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="rns-btn rns-btn-glass"
            style={{ padding: '8px 14px', fontSize: 12 }}
            onClick={() => setAdminOpen(true)}
          >
            <ShieldCheck size={14} color="#16B8A6" /> Admin Console
          </button>

          <button
            type="button"
            className="rns-btn rns-btn-glass"
            style={{ padding: '8px 14px', fontSize: 12 }}
            onClick={() => {
              if (forceMobilePreview) {
                setForceMobilePreview(false);
              } else {
                setExpandedLayout(!expandedLayout);
              }
            }}
          >
            {forceMobilePreview ? <Maximize2 size={14} /> : expandedLayout ? <Smartphone size={14} /> : <Maximize2 size={14} />}
            <span>{forceMobilePreview ? 'Desktop View' : expandedLayout ? 'Mobile Frame' : 'Responsive View'}</span>
          </button>

          {onboardingStep === 'ready' && (
            <button
              type="button"
              className="rns-btn rns-btn-glass"
              style={{ padding: '8px 14px', fontSize: 12 }}
              onClick={() => openVault(role === 'partner' ? 'partner' : 'customer')}
            >
              <ShieldCheck size={14} color="#397BFF" /> ClothCare Vault
            </button>
          )}

          {onboardingStep === 'ready' && (
            <button
              type="button"
              className="rns-btn rns-btn-glass"
              style={{ padding: '8px 14px', fontSize: 12 }}
              onClick={() => setOnboardingStep('welcome')}
            >
              <RotateCcw size={13} /> Onboarding
            </button>
          )}
        </div>
      </div>

      {/* Main Device / App Shell */}
      <div className={`rns-device-shell ${expandedLayout ? 'is-expanded' : 'is-mobile-frame'}`}>
        {onboardingStep !== 'ready' ? (
          <OnboardingFlow
            step={onboardingStep}
            onStepChange={setOnboardingStep}
            onCustomerComplete={(name) => {
              setLoggedInPartner(null);
              setRole('customer');
              setUserName(name);
              setOnboardingStep('ready');
            }}
            partnerAccounts={partnerAccounts}
            onRegisterPartner={handleRegisterPartner}
            onPartnerAuthenticated={handlePartnerAuthenticated}
            onOpenAdminReview={() => setAdminOpen(true)}
            onToast={showToast}
            reducedMotion={reducedMotion}
          />
        ) : (
          <>
            <div className="rns-scroll-area">
              <AnimatePresence mode="wait" initial={false}>
                {role === 'customer' || loggedInPartner?.verificationStatus !== 'approved' ? (
                  <AnimatedPageTransition key={`cust-${customerTab}`} pageKey={`cust-${customerTab}`}>
                    {customerTab === 'home' && (
                    <HomeScreen
                      userName={userName}
                      currentAddress={currentAddress}
                      onOpenAddressPicker={() => setShowAddressSheet(true)}
                      onOpenNotifications={() => setShowNotifSheet(true)}
                      onSearchFocus={(q = '') => {
                        setExploreQuery(q);
                        if (q.trim()) {
                          setExploreCategory('all');
                        }
                        setCustomerTab('explore');
                      }}
                      onSeeAllResults={(q, cat) => {
                        setExploreQuery(q);
                        setExploreCategory(cat);
                        setCustomerTab('explore');
                      }}
                      selectedCategory={exploreCategory}
                      onSelectCategory={(catId) => {
                        setExploreCategory(catId);
                      }}
                      shops={SHOPS}
                      favorites={favorites}
                      onToggleFavorite={toggleFavorite}
                      onSelectShop={(shop) => setActiveShop(shop)}
                      activeOrder={activeOrder}
                      lastCompletedOrder={lastCompletedOrder}
                      onTrackOrder={(order) => setTrackingOrderId(order.id)}
                      onQuickReorder={handleQuickReorder}
                      onBookExpress={() =>
                        setBookingContext({ shop: SHOPS[0], category: 'dry-clean', offer: activeOffer })
                      }
                      offers={offers}
                      onSelectOffer={handleSelectOffer}
                      onInspectOffer={(offer) => setInspectedOffer(offer)}
                      onViewAllOffers={() => setCustomerTab('offers')}
                      onToast={showToast}
                      reducedMotion={reducedMotion}
                    />
                  )}

                  {customerTab === 'offers' && (
                    <OffersPage
                      offers={offers}
                      redeemedCodes={redeemedCodes}
                      onBackHome={() => setCustomerTab('home')}
                      onClaimOffer={handleSelectOffer}
                      onInspectOffer={(offer) => setInspectedOffer(offer)}
                      onToast={showToast}
                      layout="mobile"
                      reducedMotion={reducedMotion}
                    />
                  )}

                  {customerTab === 'explore' && (
                    <ExploreScreen
                      shops={SHOPS}
                      favorites={favorites}
                      onToggleFavorite={toggleFavorite}
                      onSelectShop={(shop) => setActiveShop(shop)}
                      initialQuery={exploreQuery}
                      initialCategory={exploreCategory}
                      onCategoryChange={setExploreCategory}
                    />
                  )}

                  {customerTab === 'orders' && (
                    <OrdersScreen
                      orders={orders}
                      onTrackOrder={(order) => setTrackingOrderId(order.id)}
                      onReorder={handleQuickReorder}
                    />
                  )}

                  {customerTab === 'favorites' && (
                    <FavoritesScreen
                      shops={SHOPS}
                      favorites={favorites}
                      onToggleFavorite={toggleFavorite}
                      onSelectShop={(shop) => setActiveShop(shop)}
                    />
                  )}

                  {customerTab === 'profile' && (
                    <ProfileScreen
                      userName={userName}
                      addresses={addresses}
                      onAddAddress={(addr) => {
                        setAddresses((prev) => [...prev, addr]);
                        setSelectedAddressId(addr.id);
                      }}
                      reducedMotion={reducedMotion}
                      onToggleReducedMotion={() => setReducedMotion(!reducedMotion)}
                      onOpenFavorites={() => setCustomerTab('favorites')}
                      onOpenVault={() => openVault('customer')}
                    />
                  )}
                  </AnimatedPageTransition>
                ) : (
                  <AnimatedPageTransition key={`part-${partnerTab}`} pageKey={`part-${partnerTab}`}>
                  {partnerTab === 'overview' && (
                    <PartnerOverviewScreen
                      orders={orders}
                      onGoToOrders={() => setPartnerTab('orders')}
                      onAcceptOrder={handleAcceptPartnerOrder}
                      onAdvanceOrder={handleAdvanceOrderStage}
                      onOpenVault={() => openVault('partner')}
                    />
                  )}

                  {partnerTab === 'orders' && (
                    <PartnerOrdersScreen
                      orders={orders}
                      onAcceptOrder={handleAcceptPartnerOrder}
                      onRejectOrder={handleRejectPartnerOrder}
                      onAdvanceOrder={handleAdvanceOrderStage}
                    />
                  )}

                  {partnerTab === 'services' && (
                    <PartnerServicesScreen
                      services={partnerServices}
                      onUpdateService={handleUpdatePartnerService}
                    />
                  )}

                  {partnerTab === 'earnings' && <PartnerEarningsScreen orders={orders} />}

                  {partnerTab === 'profile' && (
                    <PartnerProfileScreen
                      onSwitchToCustomer={() => {
                        setRole('customer');
                        setCustomerTab('home');
                      }}
                    />
                  )}
                  </AnimatedPageTransition>
                )}
              </AnimatePresence>
            </div>

            {/* Floating Liquid Glass Bottom Navigation */}
            <LiquidGlassNavigation
              role={role}
              customerTab={customerTab}
              partnerTab={partnerTab}
              onCustomerTabChange={setCustomerTab}
              onPartnerTabChange={setPartnerTab}
              activeOrderCount={activeOrderCount}
              pendingPartnerCount={pendingPartnerCount}
            />
          </>
        )}
      </div>
      </div>
      )}

        {/* Shop Details Overlay */}
        {activeShop && (
          <ShopDetailsSheet
            shop={activeShop}
            initialCategory={exploreCategory}
            isFavorite={favorites.includes(activeShop.id)}
            onToggleFavorite={toggleFavorite}
            onClose={() => setActiveShop(null)}
            onBookNow={(shop, preselectedCategory) => {
              setBookingContext({
                shop,
                category: preselectedCategory ?? shop.services[0],
                offer: activeOffer,
              });
            }}
          />
        )}

        {/* Booking & Checkout Overlay */}
        {bookingContext && (
          <BookingCheckoutFlow
            shop={bookingContext.shop}
            initialCategory={bookingContext.category}
            addresses={addresses}
            userName={userName}
            activeOffer={bookingContext.offer ?? activeOffer}
            onClose={() => setBookingContext(null)}
            onOrderCreated={handleOrderCreated}
            onOpenTracking={(order) => {
              setBookingContext(null);
              setActiveShop(null);
              setTrackingOrderId(order.id);
              setCustomerTab('orders');
            }}
          />
        )}

        {/* 10-Stage Order Tracking Overlay */}
        {trackingOrder && (
          <OrderTrackingSheet
            order={trackingOrder}
            onClose={() => setTrackingOrderId(null)}
            onAdvanceStageDemo={handleAdvanceOrderStage}
            onOpenVault={() => {
              setTrackingOrderId(null);
              openVault('customer');
            }}
          />
        )}

        {/* ClothCare Vault — Garment Protection & Dispute Management */}
        {vaultOpen && (
          <ClothCareVault
            records={garmentRecords}
            initialPerspective={vaultPerspective}
            onUpdateRecord={(updated) =>
              setGarmentRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
            }
            onCreateRecord={(created) => setGarmentRecords((prev) => [created, ...prev])}
            onClose={() => setVaultOpen(false)}
            onToast={showToast}
          />
        )}

        {/* Address Picker Bottom Sheet */}
        <BottomSheet
          open={showAddressSheet}
          onClose={() => setShowAddressSheet(false)}
          title="Select Pickup Location"
          subtitle="Choose where we should collect your garments"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {addresses.map((addr) => {
              const active = addr.id === selectedAddressId;
              return (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => {
                    setSelectedAddressId(addr.id);
                    setShowAddressSheet(false);
                  }}
                  className="rns-card"
                  style={{
                    padding: 14,
                    textAlign: 'left',
                    cursor: 'pointer',
                    border: active ? '1.5px solid var(--accent-blue)' : undefined,
                    background: active ? 'rgba(85,119,255,0.06)' : undefined,
                  }}
                >
                  <div style={{ fontSize: 13.5, fontWeight: 700 }}>{addr.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>
                    {addr.address}
                  </div>
                </button>
              );
            })}
          </div>
        </BottomSheet>

        {/* Notifications Bottom Sheet */}
        <BottomSheet
          open={showNotifSheet}
          onClose={() => setShowNotifSheet(false)}
          title="Notifications"
          subtitle="Live updates from your ateliers"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              {
                title: 'Ironing & Folding in progress',
                desc: 'Atelier Blanc Care is steam-pressing order RNS-8492.',
                time: '8m ago',
              },
              {
                title: '₹100 Silk Care Credit Unlocked',
                desc: 'Use RINSELY Plus on your next dry-clean booking.',
                time: '2h ago',
              },
            ].map((n) => (
              <div key={n.title} className="rns-card" style={{ padding: 13, display: 'flex', gap: 10 }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 11,
                    background: 'var(--accent-blue-soft)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Bell size={16} color="#125BCE" />
                </div>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 700 }}>{n.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>{n.desc}</div>
                  <div style={{ fontSize: 10.5, color: 'var(--ink-muted)', marginTop: 4 }}>{n.time}</div>
                </div>
              </div>
            ))}
          </div>
        </BottomSheet>
        {/* Offer Detail Modal */}
        {inspectedOffer && (
          <OfferDetailModal
            offer={inspectedOffer}
            redeemedCodes={redeemedCodes}
            onClose={() => setInspectedOffer(null)}
            onClaimOffer={handleSelectOffer}
            onToast={showToast}
          />
        )}

        {/* Admin Review & Offers Console */}
        <AdminConsoleModal
          open={adminOpen}
          onClose={() => setAdminOpen(false)}
          partnerAccounts={partnerAccounts}
          onUpdatePartnerStatus={handleUpdatePartnerStatus}
          offers={offers}
          onSaveOffer={handleSaveOffer}
          onDeleteOffer={handleDeleteOffer}
          onToast={showToast}
        />

        {/* Floating Liquid Glass Toast */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: -14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className="rns-glass-strong"
              style={{
                position: 'fixed',
                top: 16,
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 2000,
                padding: '9px 16px',
                borderRadius: 99,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                fontSize: 12.5,
                fontWeight: 700,
                color: 'var(--ink-graphite)',
                whiteSpace: 'nowrap',
                pointerEvents: 'none',
              }}
            >
              <Sparkles size={14} color="#125BCE" />
              <span>{toastMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>
    </MotionConfig>
    </OverlayProvider>
  );
}

export default App;
