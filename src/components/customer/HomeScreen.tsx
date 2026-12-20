import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  ChevronDown,
  MapPin,
  RotateCcw,
  Search,
} from 'lucide-react';
import { SERVICE_CATEGORIES, formatINR } from '../../data/mockData';
import type {
  LaundryOrder,
  LaundryShop,
  PromoOffer,
  SavedAddress,
  ServiceCategoryId,
} from '../../types/rinsely';
import { ORDER_STAGES } from '../../types/rinsely';
import { PriceDisplay, StatusBadge } from '../ui/GlassPrimitives';
import { ServiceCategorySelector } from '../ui/ServiceCategorySelector';
import { ShopCard } from '../ui/ShopCard';
import { OffersSpotlight } from './OffersSpotlight';

interface HomeScreenProps {
  userName: string;
  currentAddress: SavedAddress;
  onOpenAddressPicker: () => void;
  onOpenNotifications: () => void;
  onSearchFocus: (query?: string) => void;
  selectedCategory: ServiceCategoryId | 'all';
  onSelectCategory: (categoryId: ServiceCategoryId | 'all') => void;
  shops: LaundryShop[];
  favorites: string[];
  onToggleFavorite: (shopId: string) => void;
  onSelectShop: (shop: LaundryShop) => void;
  activeOrder?: LaundryOrder;
  lastCompletedOrder?: LaundryOrder;
  onTrackOrder: (order: LaundryOrder) => void;
  onQuickReorder: (order: LaundryOrder) => void;
  onBookExpress: () => void;
  offers: PromoOffer[];
  onSelectOffer: (offer: PromoOffer) => void;
  onInspectOffer: (offer: PromoOffer) => void;
  onViewAllOffers: () => void;
  onToast?: (msg: string) => void;
  reducedMotion?: boolean;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  userName,
  currentAddress,
  onOpenAddressPicker,
  onOpenNotifications,
  onSearchFocus,
  selectedCategory,
  onSelectCategory,
  shops,
  favorites,
  onToggleFavorite,
  onSelectShop,
  activeOrder,
  lastCompletedOrder,
  onTrackOrder,
  onQuickReorder,
  onBookExpress: _onBookExpress,
  offers,
  onSelectOffer,
  onInspectOffer,
  onViewAllOffers,
  onToast,
  reducedMotion = false,
}) => {
  const firstName = userName.split(' ')[0] || 'Aarav';
  const activeStage = activeOrder ? ORDER_STAGES[activeOrder.stageIndex] : null;
  const activePercent = activeOrder ? Math.round(((activeOrder.stageIndex + 1) / 10) * 100) : 0;
  const selectedCategoryMeta =
    selectedCategory !== 'all'
      ? SERVICE_CATEGORIES.find((c) => c.id === selectedCategory) ?? null
      : null;
  const filteredShops =
    selectedCategory === 'all'
      ? shops
      : shops.filter((shop) => shop.services.includes(selectedCategory));

  return (
    <div className="rns-page-pad rns-animate-in">
      {/* Floating Header: Location & Notification Bubble */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <button
          type="button"
          onClick={onOpenAddressPicker}
          className="rns-glass-strong"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 13px 7px 8px',
            borderRadius: 99,
            cursor: 'pointer',
            maxWidth: '78%',
          }}
        >
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #397BFF 0%, #65E5E8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(57,123,255,0.3)',
            }}
          >
            <MapPin size={14} color="#FFFFFF" strokeWidth={2.4} />
          </div>
          <div style={{ textAlign: 'left', minWidth: 0 }}>
            <div className="rns-type-label" style={{ color: 'var(--ocean-blue)', fontWeight: 600 }}>
              {currentAddress.label}
            </div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: 'var(--ink-graphite)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {currentAddress.address}
            </div>
          </div>
          <ChevronDown size={14} color="var(--ink-muted)" style={{ flexShrink: 0 }} />
        </button>

        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label="Notifications"
          className="rns-glass-strong rns-btn rns-btn-icon"
          style={{ position: 'relative', flexShrink: 0 }}
        >
          <Bell size={18} color="var(--ink-graphite)" />
          <span
            style={{
              position: 'absolute',
              top: 9,
              right: 10,
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: '#FF987D',
              boxShadow: '0 0 0 2px #fff',
            }}
          />
        </button>
      </div>

      {/* Personalized Greeting + Floating Search */}
      <div style={{ marginBottom: 16 }}>
        <p className="rns-type-support" style={{ color: 'var(--ink-muted)' }}>
          Good morning, {firstName}
        </p>
        <h1 className="rns-type-page" style={{ marginTop: 2 }}>
          Fresh care, close by.
        </h1>
      </div>

      <button
        type="button"
        onClick={() => onSearchFocus('')}
        className="rns-glass-strong"
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '13px 16px',
          borderRadius: 22,
          cursor: 'pointer',
          marginBottom: 18,
          textAlign: 'left',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--ink-muted)', fontSize: 13.5 }}>
          <Search size={17} color="#125BCE" />
          <span>Search laundry shops or services</span>
        </div>
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: '#FFFFFF',
            background: 'linear-gradient(135deg, #125BCE 0%, #2878F0 100%)',
            padding: '5px 11px',
            borderRadius: 99,
          }}
        >
          Explore
        </span>
      </button>

      {/* OFFERS SECTION AT TOP */}
      <OffersSpotlight
        offers={offers}
        onClaimOffer={onSelectOffer}
        onInspectOffer={onInspectOffer}
        onViewAllOffers={onViewAllOffers}
        onToast={onToast}
        layout="mobile"
        reducedMotion={reducedMotion}
      />

      {/* Active Order Liquid Glass Card */}
      {activeOrder && activeStage && (
        <motion.div
          whileTap={{ scale: 0.985 }}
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
            padding: 16,
            borderRadius: 24,
            marginBottom: 22,
            cursor: 'pointer',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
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
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-secondary)' }}>
              ETA {activeOrder.estimatedCompletion}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div className="rns-type-card">{activeStage.label}</div>
              <div className="rns-type-support" style={{ marginTop: 2 }}>
                {activeOrder.shopName} · Step {activeOrder.stageIndex + 1} of 10
              </div>
            </div>
            <span className="rns-btn rns-btn-liquid" style={{ minHeight: 38, padding: '0 14px', fontSize: 13 }}>
              Track order <ArrowRight size={13} />
            </span>
          </div>

          <div
            style={{
              height: 7,
              borderRadius: 99,
              background: 'rgba(37, 37, 58, 0.08)',
              marginTop: 12,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${activePercent}%`,
                height: '100%',
                borderRadius: 99,
                background: 'linear-gradient(90deg, #71DFD0 0%, #16B8A6 45%, #2878F0 100%)',
                transition: 'width 0.4s var(--spring-ease)',
              }}
            />
          </div>
        </motion.div>
      )}

      {/* 4 Main Service Categories + More Sheet */}
      <section aria-label="Services" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h3 className="rns-type-section">Services</h3>
          {selectedCategory !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              style={{
                background: 'none',
                border: 'none',
                color: '#125BCE',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Show all
            </button>
          )}
        </div>
        <ServiceCategorySelector
          selectedCategory={selectedCategory}
          onSelectCategory={onSelectCategory}
          layoutIdPrefix="home-cat"
        />
      </section>

      {/* Quick Reorder Card */}
      {lastCompletedOrder && (
        <div
          className="rns-glass-strong"
          style={{
            borderRadius: 24,
            padding: 15,
            marginBottom: 22,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10.5, fontWeight: 800, color: 'var(--ocean-blue)' }}>
              <RotateCcw size={13} /> QUICK REORDER
            </div>
            <div style={{ fontSize: 14.5, fontWeight: 800, marginTop: 3 }}>{lastCompletedOrder.serviceLabel}</div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
              {lastCompletedOrder.shopName} • {formatINR(lastCompletedOrder.total)}
            </div>
          </div>
          <button
            type="button"
            className="rns-btn rns-btn-primary"
            style={{ padding: '8px 14px', fontSize: 12, flexShrink: 0 }}
            onClick={() => onQuickReorder(lastCompletedOrder)}
          >
            Repeat Order
          </button>
        </div>
      )}

      {/* Featured Nearby Partners */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <div>
          <h3 className="rns-type-section">
            {selectedCategoryMeta ? `${selectedCategoryMeta.name} ateliers` : 'Nearby ateliers'}
          </h3>
          {selectedCategoryMeta && (
            <p className="rns-type-label" style={{ marginTop: 2, color: '#16B8A6', fontWeight: 600 }}>
              {filteredShops.length} atelier{filteredShops.length === 1 ? '' : 's'} with real service pricing
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onSearchFocus('')}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--ocean-blue)',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          Explore nearby
        </button>
      </div>

      <div className="rns-hscroll" style={{ marginBottom: 22 }}>
        {filteredShops.map((shop) => (
          <ShopCard
            key={shop.id}
            shop={shop}
            compact
            selectedCategory={selectedCategory}
            isFavorite={favorites.includes(shop.id)}
            onToggleFavorite={onToggleFavorite}
            onSelect={onSelectShop}
          />
        ))}
      </div>

      {/* Recently Used & Popular Choices */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h3 className="rns-type-section">Recently visited</h3>
        <StatusBadge variant="verified" label="Top Rated" />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {shops.slice(0, 2).map((shop) => (
          <div
            key={`recent-${shop.id}`}
            onClick={() => onSelectShop(shop)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectShop(shop);
              }
            }}
            className="rns-glass-strong"
            style={{
              padding: 12,
              borderRadius: 22,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              cursor: 'pointer',
            }}
          >
            <img
              src={shop.image}
              alt={shop.name}
              style={{ width: 62, height: 62, borderRadius: 16, objectFit: 'cover', flexShrink: 0 }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--ink-graphite)' }}>
                {shop.name}
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
                {shop.distanceKm} km • {shop.turnaround} • ★ {shop.rating}
              </div>
            </div>
            <PriceDisplay amount={shop.startingPrice} size="sm" />
          </div>
        ))}
      </div>
    </div>
  );
};
