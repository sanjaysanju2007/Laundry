import React, { useState } from 'react';
import {
  Check,
  ChevronLeft,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { formatINR } from '../../data/mockData';
import type { LaundryOrder, OrderStageIndex } from '../../types/rinsely';
import { ORDER_STAGES } from '../../types/rinsely';
import { OverlayPortal } from '../../context/OverlayContext';
import { useOverlayRegistration } from '../../context/overlayHooks';
import { StatusBadge } from '../ui/GlassPrimitives';

interface OrderTrackingSheetProps {
  order: LaundryOrder;
  onClose: () => void;
  onAdvanceStageDemo: (orderId: string, nextStage: OrderStageIndex) => void;
  onOpenVault: () => void;
}

export const OrderTrackingSheet: React.FC<OrderTrackingSheetProps> = ({
  order,
  onClose,
  onAdvanceStageDemo,
  onOpenVault,
}) => {
  const [contactToast, setContactToast] = useState<string | null>(null);
  const { zIndex } = useOverlayRegistration('order-tracking-sheet', true, onClose, {
    hideBottomNav: true,
    hideBookingBar: true,
  });
  const currentStage = ORDER_STAGES[order.stageIndex];
  const progressPct = Math.round(((order.stageIndex + 1) / ORDER_STAGES.length) * 100);

  // SVG Ring math
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPct / 100) * circumference;

  const handleNextStage = () => {
    if (order.stageIndex < 9) {
      onAdvanceStageDemo(order.id, (order.stageIndex + 1) as OrderStageIndex);
    }
  };

  return (
    <OverlayPortal>
      <div
        className="rns-sheet-backdrop is-fullscreen-sheet"
        style={{ zIndex }}
        onClick={onClose}
        role="dialog"
        aria-modal="true"
      >
      <div
        className="rns-sheet-modal is-compact-modal rns-animate-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="rns-glass-strong"
          style={{
            padding: 'max(14px, env(safe-area-inset-top)) 18px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(32,35,49,0.06)',
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            onClick={onClose}
            className="rns-btn rns-btn-soft rns-btn-icon"
            style={{ width: 36, height: 36 }}
            aria-label="Back"
          >
            <ChevronLeft size={18} />
          </button>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 15, fontWeight: 800 }}>Order {order.id}</div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{order.shopName}</div>
          </div>
          <StatusBadge
            variant={order.stageIndex === 9 ? 'completed' : 'active'}
            label={order.stageIndex === 9 ? 'Delivered' : 'Live'}
          />
        </div>

        <div className="rns-scroll-area" style={{ padding: '18px 18px 40px' }}>
          {/* Signature Prismatic Visual Progress Arc Hero */}
          <div
            className="rns-glass-prismatic"
            style={{
              padding: '22px 18px',
              borderRadius: 30,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              marginBottom: 16,
            }}
          >
            <div style={{ position: 'relative', width: 146, height: 146, marginBottom: 14 }}>
              <svg width="146" height="146" viewBox="0 0 140 140" style={{ transform: 'rotate(-90deg)' }}>
                <defs>
                  <linearGradient id="rnsArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#71DFD0" />
                    <stop offset="45%" stopColor="#16B8A6" />
                    <stop offset="80%" stopColor="#2878F0" />
                    <stop offset="100%" stopColor="#125BCE" />
                  </linearGradient>
                </defs>
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="rgba(57, 123, 255, 0.14)"
                  strokeWidth="10"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="url(#rnsArcGrad)"
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{ transition: 'stroke-dashoffset 0.55s var(--spring-ease)' }}
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span style={{ fontSize: 25, fontWeight: 800, color: 'var(--ink-graphite)' }}>
                  {progressPct}%
                </span>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--ocean-blue)' }}>
                  Stage {order.stageIndex + 1}/10
                </span>
              </div>
            </div>

            <h2 className="rns-type-section">{currentStage.label}</h2>
            <p className="rns-type-body" style={{ fontSize: 14, marginTop: 4, maxWidth: 280 }}>
              {currentStage.detail}
            </p>
            <div
              className="rns-type-support"
              style={{
                marginTop: 12,
                padding: '6px 14px',
                borderRadius: 99,
                background:
                  order.stageIndex === 9
                    ? 'linear-gradient(135deg, rgba(169,235,211,0.55) 0%, rgba(101,229,232,0.45) 100%)'
                    : 'rgba(57,123,255,0.10)',
                color: order.stageIndex === 9 ? 'var(--success-mint)' : 'var(--ocean-blue)',
                fontWeight: 600,
              }}
            >
              {order.stageIndex === 9 ? 'Delivered cleanly' : `Estimated completion: ${order.estimatedCompletion}`}
            </div>

            {order.stageIndex < 9 && (
              <button
                type="button"
                onClick={handleNextStage}
                className="rns-btn rns-btn-liquid"
                style={{ marginTop: 14, padding: '10px 18px', fontSize: 12.5 }}
              >
                <Sparkles size={14} color="#397BFF" />
                Simulate Next Stage (Demo)
              </button>
            )}
          </div>

          {/* 10-Stage Visual Bento Stepper */}
          <div className="rns-card" style={{ padding: 16, marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h4 style={{ fontSize: 15, fontWeight: 700 }}>10-Stage Care Journey</h4>
              <StatusBadge variant="demo" label="Interactive" />
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 8,
              }}
            >
              {ORDER_STAGES.map((stage, idx) => {
                const done = idx < order.stageIndex || order.stageIndex === 9;
                const current = idx === order.stageIndex && order.stageIndex < 9;
                return (
                  <div
                    key={stage.key}
                    style={{
                      padding: '9px 10px',
                      borderRadius: 14,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      background: current
                        ? 'linear-gradient(135deg, rgba(40,120,240,0.14) 0%, rgba(113,223,208,0.18) 100%)'
                        : done
                          ? 'rgba(22, 184, 166, 0.10)'
                          : 'var(--bg-pearl)',
                      border: current
                        ? '1px solid rgba(40,120,240,0.4)'
                        : '1px solid rgba(23,45,59,0.06)',
                      transition: 'all 0.25s var(--spring-ease)',
                    }}
                  >
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 10.5,
                        fontWeight: 700,
                        background: done
                          ? '#16B8A6'
                          : current
                            ? '#125BCE'
                            : 'rgba(23,45,59,0.10)',
                        color: done || current ? '#FFFFFF' : 'var(--ink-muted)',
                      }}
                    >
                      {done ? <Check size={12} strokeWidth={3} /> : idx + 1}
                    </div>
                    <span
                      style={{
                        fontSize: 11.5,
                        fontWeight: current || done ? 700 : 500,
                        color: current
                          ? 'var(--accent-blue)'
                          : done
                            ? 'var(--ink-graphite)'
                            : 'var(--ink-muted)',
                      }}
                    >
                      {stage.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery Partner & Shop Contact */}
          {order.rider && (
            <div className="rns-card" style={{ padding: 14, marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      background: 'var(--accent-blue-soft)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Truck size={18} color="#125BCE" />
                  </div>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>{order.rider.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{order.rider.vehicle}</div>
                  </div>
                </div>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12, fontWeight: 700 }}>
                  <Star size={12} fill="#F59E0B" color="#F59E0B" /> {order.rider.rating}
                </span>
              </div>

              <div className="rns-bento-2">
                <button
                  type="button"
                  className="rns-btn rns-btn-soft"
                  style={{ padding: '9px 12px', fontSize: 12 }}
                  onClick={() => setContactToast(`Demo call initiated to ${order.rider?.name}`)}
                >
                  <Phone size={14} /> Call Rider
                </button>
                <button
                  type="button"
                  className="rns-btn rns-btn-glass"
                  style={{ padding: '9px 12px', fontSize: 12 }}
                  onClick={() => setContactToast(`Demo chat opened with ${order.shopName}`)}
                >
                  <MessageCircle size={14} /> Contact shop
                </button>
              </div>
              {contactToast && (
                <div
                  style={{
                    marginTop: 10,
                    padding: '7px 10px',
                    borderRadius: 10,
                    background: 'var(--accent-blue-soft)',
                    color: 'var(--accent-blue)',
                    fontSize: 11.5,
                    fontWeight: 600,
                    textAlign: 'center',
                  }}
                >
                  {contactToast}
                </div>
              )}
            </div>
          )}

          {/* Order Summary */}
          <div className="rns-card" style={{ padding: 16, marginBottom: 14 }}>
            <h4 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>Order Summary</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {order.items.map((it) => (
                <div
                  key={it.name}
                  style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--ink-secondary)' }}
                >
                  <span>
                    {it.quantity} × {it.name}
                  </span>
                  <span style={{ fontWeight: 600, color: 'var(--ink-graphite)' }}>
                    {formatINR(it.quantity * it.unitPrice)}
                  </span>
                </div>
              ))}
              <div style={{ height: 1, background: 'rgba(32,35,49,0.06)', margin: '6px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 700 }}>
                <span>Total ({order.paymentMethod.toUpperCase()})</span>
                <span>{formatINR(order.total)}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenVault}
            className="rns-btn rns-btn-liquid"
            style={{ width: '100%' }}
          >
            <ShieldCheck size={16} color="#397BFF" />
            <span>Open Garments in ClothCare Vault</span>
          </button>
        </div>
      </div>
    </div>
    </OverlayPortal>
  );
};
