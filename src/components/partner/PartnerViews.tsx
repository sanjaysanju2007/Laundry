import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  Phone,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Store,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { PARTNER_REVENUE_SERIES, formatINR } from '../../data/mockData';
import type {
  LaundryOrder,
  OrderStageIndex,
  PartnerServiceConfig,
} from '../../types/rinsely';
import { ORDER_STAGES } from '../../types/rinsely';
import { StatusBadge } from '../ui/GlassPrimitives';

interface PartnerOverviewProps {
  orders: LaundryOrder[];
  onGoToOrders: () => void;
  onAcceptOrder: (orderId: string) => void;
  onAdvanceOrder: (orderId: string, nextStage: OrderStageIndex) => void;
  onOpenVault: () => void;
}

export const PartnerOverviewScreen: React.FC<PartnerOverviewProps> = ({
  orders,
  onGoToOrders,
  onAcceptOrder,
  onAdvanceOrder,
  onOpenVault,
}) => {
  const pendingOrders = orders.filter((o) => o.status === 'active' && o.stageIndex === 0);
  const inProgressOrders = orders.filter(
    (o) => o.status === 'active' && o.stageIndex > 0 && o.stageIndex < 9
  );
  const completedOrders = orders.filter((o) => o.status === 'completed' || o.stageIndex === 9);

  const todayEarnings = 15840 + orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
  const monthlyEarnings = 247300 + todayEarnings;

  return (
    <div className="rns-page-pad rns-animate-in">
      {/* Partner Operational Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 18,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="rns-type-label" style={{ color: 'var(--ocean-blue)', fontWeight: 600 }}>
              Partner Console
            </span>
            <StatusBadge variant="verified" label="Online" />
          </div>
          <h1 className="rns-type-page" style={{ marginTop: 2 }}>Atelier Blanc Care</h1>
        </div>
        <div
          className="rns-glass-strong"
          style={{
            padding: '8px 12px',
            borderRadius: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          <Star size={14} fill="#F59E0B" color="#F59E0B" /> 4.9
        </div>
      </div>

      {/* Revenue Hero Bento */}
      <div className="rns-bento-2" style={{ marginBottom: 14 }}>
        <div
          style={{
            borderRadius: 22,
            padding: 16,
            background: 'linear-gradient(135deg, #202331 0%, #323850 100%)',
            color: '#FFFFFF',
            boxShadow: 'var(--shadow-float)',
          }}
        >
          <div style={{ fontSize: 11.5, opacity: 0.78, fontWeight: 500 }}>Today&apos;s Revenue</div>
          <div style={{ fontSize: 22, fontWeight: 800, marginTop: 6 }}>{formatINR(todayEarnings)}</div>
          <div style={{ fontSize: 11, color: '#7EE2B8', marginTop: 6, fontWeight: 600 }}>
            +14.2% vs yesterday
          </div>
        </div>

        <div
          className="rns-glass-strong"
          style={{
            borderRadius: 22,
            padding: 16,
          }}
        >
          <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 600 }}>Monthly Revenue</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--ink-graphite)', marginTop: 6 }}>
            {formatINR(monthlyEarnings)}
          </div>
          <div style={{ fontSize: 11, color: 'var(--accent-blue)', marginTop: 6, fontWeight: 600 }}>
            98.4% on-time delivery
          </div>
        </div>
      </div>

      {/* ClothCare Vault Partner Quick Entry */}
      <button
        type="button"
        onClick={onOpenVault}
        className="rns-glass-prismatic"
        style={{
          width: '100%',
          padding: '13px 15px',
          borderRadius: 20,
          marginBottom: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ShieldCheck size={19} color="#397BFF" />
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 800 }}>ClothCare Vault Inspections</div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
              Log intake photos, QC checks &amp; respond to disputes
            </div>
          </div>
        </div>
        <ArrowRight size={16} color="#397BFF" />
      </button>

      {/* 4 Operational KPIs */}
      <div className="rns-bento-2" style={{ marginBottom: 20 }}>
        {[
          { label: "Today's Orders", value: orders.length + 14, color: 'var(--ink-graphite)' },
          { label: 'Pending Requests', value: pendingOrders.length, color: '#D98218' },
          { label: 'In Progress', value: inProgressOrders.length, color: 'var(--accent-blue)' },
          { label: 'Completed', value: completedOrders.length + 11, color: 'var(--success-mint)' },
        ].map((kpi) => (
          <div key={kpi.label} className="rns-card" style={{ padding: '13px 14px' }}>
            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 600 }}>{kpi.label}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: kpi.color, marginTop: 4 }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Actionable Queue */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <h3 style={{ fontSize: 16.5, fontWeight: 700 }}>Active Queue</h3>
        <button
          type="button"
          onClick={onGoToOrders}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--accent-blue)',
            fontSize: 12.5,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Manage all
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
        {orders
          .filter((o) => o.status === 'active')
          .slice(0, 3)
          .map((order) => {
            const stage = ORDER_STAGES[order.stageIndex];
            const isPending = order.stageIndex === 0;
            return (
              <div key={order.id} className="rns-card" style={{ padding: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: 14, fontWeight: 700 }}>{order.id}</span>
                    <span style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginLeft: 8 }}>
                      {order.customerName}
                    </span>
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 800 }}>{formatINR(order.total)}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 4 }}>
                  {order.serviceLabel} • {order.items.map((i) => `${i.quantity} ${i.name}`).join(', ')}
                </div>

                <div
                  style={{
                    marginTop: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <StatusBadge variant="active" label={stage.label} />
                  {isPending ? (
                    <button
                      type="button"
                      className="rns-btn rns-btn-primary"
                      style={{ padding: '7px 14px', fontSize: 12 }}
                      onClick={() => onAcceptOrder(order.id)}
                    >
                      <Check size={13} /> Accept Request
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="rns-btn rns-btn-glass"
                      style={{ padding: '7px 13px', fontSize: 12 }}
                      onClick={() =>
                        onAdvanceOrder(order.id, Math.min(9, order.stageIndex + 1) as OrderStageIndex)
                      }
                    >
                      Advance Stage <ArrowRight size={13} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
      </div>

      {/* Customer Feedback Highlight */}
      <h3 style={{ fontSize: 16.5, fontWeight: 700, marginBottom: 10 }}>Recent Customer Feedback</h3>
      <div className="rns-card" style={{ padding: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 13.5, fontWeight: 700 }}>Ananya Sharma</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#F59E0B' }}>★★★★★ 5.0</span>
        </div>
        <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 5, lineHeight: 1.45 }}>
          “My linen shirts came back smelling like fresh rain with zero creases. Packaging is super thoughtful.”
        </p>
      </div>
    </div>
  );
};

interface PartnerOrdersProps {
  orders: LaundryOrder[];
  onAcceptOrder: (orderId: string) => void;
  onRejectOrder: (orderId: string) => void;
  onAdvanceOrder: (orderId: string, nextStage: OrderStageIndex) => void;
}

export const PartnerOrdersScreen: React.FC<PartnerOrdersProps> = ({
  orders,
  onAcceptOrder,
  onRejectOrder,
  onAdvanceOrder,
}) => {
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [contactMsg, setContactMsg] = useState<string | null>(null);

  const visibleOrders = orders.filter((o) => {
    if (filter === 'active') return o.status === 'active';
    if (filter === 'completed') return o.status === 'completed';
    return true;
  });

  return (
    <div className="rns-page-pad rns-animate-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h1 className="rns-type-page">Orders</h1>
          <p className="rns-type-support" style={{ marginTop: 2 }}>
            Updates sync with customer tracking
          </p>
        </div>
        <StatusBadge variant="demo" label="Live Sync" />
      </div>

      <div className="rns-glass" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', padding: 4, borderRadius: 16, marginBottom: 16 }}>
        {(['all', 'active', 'completed'] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            style={{
              border: 'none',
              borderRadius: 12,
              padding: '8px 6px',
              fontSize: 12.5,
              fontWeight: 700,
              textTransform: 'capitalize',
              cursor: 'pointer',
              background: filter === key ? '#FFFFFF' : 'transparent',
              color: filter === key ? 'var(--accent-blue)' : 'var(--ink-muted)',
              boxShadow: filter === key ? 'var(--shadow-soft)' : 'none',
            }}
          >
            {key}
          </button>
        ))}
      </div>

      {contactMsg && (
        <div
          style={{
            marginBottom: 12,
            padding: '9px 12px',
            borderRadius: 12,
            background: 'var(--accent-blue-soft)',
            color: 'var(--accent-blue)',
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          {contactMsg}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {visibleOrders.map((order) => {
          const stage = ORDER_STAGES[order.stageIndex];
          const isPending = order.status === 'active' && order.stageIndex === 0;
          return (
            <div key={order.id} className="rns-card" style={{ padding: 15 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 15, fontWeight: 800 }}>{order.id}</span>
                    <StatusBadge
                      variant={order.status}
                      label={order.status === 'active' ? stage.label : undefined}
                    />
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>{order.customerName}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                    {order.pickupAddress} • {order.pickupDate}, {order.pickupSlot}
                  </div>
                </div>
                <div style={{ fontSize: 16, fontWeight: 800 }}>{formatINR(order.total)}</div>
              </div>

              <div
                style={{
                  marginTop: 10,
                  padding: '9px 11px',
                  borderRadius: 12,
                  background: 'var(--bg-pearl)',
                  fontSize: 12,
                  color: 'var(--ink-secondary)',
                }}
              >
                <div>
                  <strong>Items:</strong>{' '}
                  {order.items.map((i) => `${i.quantity}× ${i.name}`).join(' • ')}
                </div>
                <div style={{ marginTop: 3 }}>
                  <strong>Notes:</strong> {order.specialInstructions}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                {isPending && (
                  <>
                    <button
                      type="button"
                      className="rns-btn rns-btn-primary"
                      style={{ flex: 1, padding: '9px 12px', fontSize: 12 }}
                      onClick={() => onAcceptOrder(order.id)}
                    >
                      <Check size={14} /> Accept
                    </button>
                    <button
                      type="button"
                      className="rns-btn rns-btn-soft"
                      style={{ padding: '9px 12px', fontSize: 12, color: 'var(--danger-rose)' }}
                      onClick={() => onRejectOrder(order.id)}
                    >
                      <X size={14} /> Reject
                    </button>
                  </>
                )}

                {order.status === 'active' && !isPending && order.stageIndex < 9 && (
                  <button
                    type="button"
                    className="rns-btn rns-btn-primary"
                    style={{ flex: 1, padding: '9px 14px', fontSize: 12 }}
                    onClick={() => onAdvanceOrder(order.id, (order.stageIndex + 1) as OrderStageIndex)}
                  >
                    Move to: {ORDER_STAGES[order.stageIndex + 1].label}
                  </button>
                )}

                {order.status === 'active' && order.stageIndex === 8 && (
                  <button
                    type="button"
                    className="rns-btn rns-btn-glass"
                    style={{ padding: '9px 12px', fontSize: 12 }}
                    onClick={() => onAdvanceOrder(order.id, 9)}
                  >
                    <CheckCircle2 size={14} color="#16A36E" /> Mark Delivered
                  </button>
                )}

                <button
                  type="button"
                  className="rns-btn rns-btn-soft"
                  style={{ padding: '9px 12px', fontSize: 12 }}
                  onClick={() => setContactMsg(`Demo call/SMS sent to ${order.customerName} (${order.customerPhone})`)}
                >
                  <Phone size={13} /> Contact
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface PartnerServicesProps {
  services: PartnerServiceConfig[];
  onUpdateService: (id: PartnerServiceConfig['id'], patch: Partial<PartnerServiceConfig>) => void;
}

export const PartnerServicesScreen: React.FC<PartnerServicesProps> = ({
  services,
  onUpdateService,
}) => {
  const [acceptingOrders, setAcceptingOrders] = useState(true);
  const [pickupRadiusKm, setPickupRadiusKm] = useState(5);
  const [operatingHours, setOperatingHours] = useState('7:30 AM – 10:00 PM');

  return (
    <div className="rns-page-pad rns-animate-in">
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>Shop &amp; Services</h1>
        <p style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
          Manage availability, pickup radius &amp; ₹ pricing
        </p>
      </div>

      {/* Availability & Radius Card */}
      <div className="rns-card" style={{ padding: 16, marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Store size={19} color="#125BCE" />
            <div>
              <div style={{ fontSize: 14.5, fontWeight: 700 }}>Accepting New Orders</div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                {acceptingOrders ? 'Visible to nearby customers' : 'Paused temporarily'}
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={acceptingOrders}
            onChange={() => setAcceptingOrders(!acceptingOrders)}
            style={{ width: 20, height: 20, accentColor: '#125BCE', cursor: 'pointer' }}
          />
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <MapPin size={14} color="#125BCE" /> Pickup &amp; Delivery Radius
            </span>
            <span style={{ color: 'var(--accent-blue)' }}>{pickupRadiusKm} km</span>
          </div>
          <input
            type="range"
            min={2}
            max={12}
            value={pickupRadiusKm}
            onChange={(e) => setPickupRadiusKm(Number(e.target.value))}
            style={{ width: '100%', accentColor: '#125BCE' }}
          />
        </div>

        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6 }}>
            <Clock size={13} color="#125BCE" /> Operating Hours
          </label>
          <input
            className="rns-input"
            value={operatingHours}
            onChange={(e) => setOperatingHours(e.target.value)}
          />
        </div>
      </div>

      {/* Pricing & Service Toggles */}
      <h3 style={{ fontSize: 16.5, fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
        <SlidersHorizontal size={16} color="#125BCE" /> Service Catalog &amp; Pricing
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {services.map((svc) => (
          <div key={svc.id} className="rns-card" style={{ padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 700 }}>{svc.name}</div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                  Turnaround: {svc.turnaroundHours} hrs • Per {svc.unit}
                </div>
              </div>
              <input
                type="checkbox"
                checked={svc.enabled}
                onChange={() => onUpdateService(svc.id, { enabled: !svc.enabled })}
                aria-label={`Toggle ${svc.name}`}
                style={{ width: 18, height: 18, accentColor: '#125BCE', cursor: 'pointer' }}
              />
            </div>

            {svc.enabled && (
              <div
                style={{
                  marginTop: 10,
                  paddingTop: 10,
                  borderTop: '1px solid rgba(32,35,49,0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-secondary)' }}>
                  Rate (₹ / {svc.unit})
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    type="button"
                    className="rns-btn rns-btn-soft"
                    style={{ padding: '5px 10px', fontSize: 13 }}
                    onClick={() =>
                      onUpdateService(svc.id, { pricePerUnit: Math.max(15, svc.pricePerUnit - 10) })
                    }
                  >
                    −10
                  </button>
                  <span style={{ fontWeight: 800, fontSize: 15, minWidth: 52, textAlign: 'center' }}>
                    {formatINR(svc.pricePerUnit)}
                  </span>
                  <button
                    type="button"
                    className="rns-btn rns-btn-soft"
                    style={{ padding: '5px 10px', fontSize: 13 }}
                    onClick={() => onUpdateService(svc.id, { pricePerUnit: svc.pricePerUnit + 10 })}
                  >
                    +10
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const PartnerEarningsScreen: React.FC<{ orders: LaundryOrder[] }> = ({ orders }) => {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const series = PARTNER_REVENUE_SERIES[period];
  const maxVal = Math.max(...series.map((d) => d.value), 1);
  const periodTotal = series.reduce((s, d) => s + d.value, 0);

  return (
    <div className="rns-page-pad rns-animate-in">
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>Earnings &amp; Insights</h1>
        <p style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
          Revenue breakdown &amp; settlement history
        </p>
      </div>

      {/* Period Switcher */}
      <div
        className="rns-glass"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', padding: 4, borderRadius: 16, marginBottom: 16 }}
      >
        {(['daily', 'weekly', 'monthly'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriod(p)}
            style={{
              border: 'none',
              borderRadius: 12,
              padding: '8px 6px',
              fontSize: 12.5,
              fontWeight: 700,
              textTransform: 'capitalize',
              cursor: 'pointer',
              background: period === p ? '#FFFFFF' : 'transparent',
              color: period === p ? 'var(--accent-blue)' : 'var(--ink-muted)',
              boxShadow: period === p ? 'var(--shadow-soft)' : 'none',
            }}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Interactive Bar Chart Card */}
      <div className="rns-card" style={{ padding: 18, marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
              {period} Revenue
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--ink-graphite)', marginTop: 2 }}>
              {formatINR(periodTotal)}
            </div>
          </div>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '5px 10px',
              borderRadius: 99,
              background: 'var(--success-soft)',
              color: 'var(--success-mint)',
              fontSize: 11.5,
              fontWeight: 700,
            }}
          >
            <TrendingUp size={13} /> +18.4%
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            height: 150,
            gap: 8,
            paddingTop: 12,
          }}
        >
          {series.map((bar) => {
            const pct = Math.max(14, Math.round((bar.value / maxVal) * 100));
            return (
              <div
                key={bar.label}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  height: '100%',
                  justifyContent: 'flex-end',
                  gap: 6,
                }}
              >
                <div
                  title={`${bar.label}: ${formatINR(bar.value)}`}
                  style={{
                    width: '100%',
                    maxWidth: 34,
                    height: `${pct}%`,
                    borderRadius: 10,
                    background: 'linear-gradient(180deg, #125BCE 0%, #16B8A6 100%)',
                    boxShadow: '0 6px 16px -4px rgba(18,91,206,0.32)',
                    transition: 'height 0.4s var(--spring-ease)',
                  }}
                />
                <span style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--ink-muted)' }}>{bar.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Settlement Summary */}
      <div className="rns-bento-2" style={{ marginBottom: 18 }}>
        <div className="rns-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 600 }}>Settled Payouts</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--success-mint)', marginTop: 4 }}>
            {formatINR(74200)}
          </div>
        </div>
        <div className="rns-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 600 }}>Pending Settlement</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#D98218', marginTop: 4 }}>
            {formatINR(4890)}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <h3 style={{ fontSize: 16.5, fontWeight: 700, marginBottom: 10 }}>Recent Transactions</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {orders
          .filter((o) => o.status !== 'cancelled')
          .map((o) => (
            <div
              key={`tx-${o.id}`}
              className="rns-card"
              style={{ padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 12,
                    background: 'var(--accent-blue-soft)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <IndianRupee size={16} color="#125BCE" />
                </div>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                    {o.id} • {o.customerName}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                    {o.paymentMethod.toUpperCase()} • {o.createdAt}
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 14.5, fontWeight: 800 }}>{formatINR(o.total)}</div>
                <div style={{ fontSize: 10.5, color: 'var(--success-mint)', fontWeight: 600 }}>
                  {o.paymentStatus === 'paid' ? 'Settled' : 'COD Pending'}
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};

export const PartnerProfileScreen: React.FC<{ onSwitchToCustomer: () => void }> = ({
  onSwitchToCustomer,
}) => {
  return (
    <div className="rns-page-pad rns-animate-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>Partner Profile</h1>
        <StatusBadge variant="demo" label="Partner Mode" />
      </div>

      <div className="rns-glass-strong" style={{ padding: 16, borderRadius: 24, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img
            src="/images/shop-atelier.jpg"
            alt="Atelier Blanc Care"
            style={{ width: 58, height: 58, borderRadius: 18, objectFit: 'cover' }}
          />
          <div>
            <div style={{ fontSize: 17, fontWeight: 800 }}>Atelier Blanc Care</div>
            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>100 Feet Road, Indiranagar</div>
            <div style={{ marginTop: 6 }}>
              <StatusBadge variant="verified" label="Verified Partner Studio" />
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onSwitchToCustomer}
        className="rns-btn rns-btn-primary"
        style={{ width: '100%', padding: '15px 20px' }}
      >
        <User size={17} /> Switch to Customer App
      </button>
    </div>
  );
};
