import React, { useState } from 'react';
import { ArrowRight, Calendar, Clock, Download, RotateCcw } from 'lucide-react';
import { formatINR } from '../../data/mockData';
import type { LaundryOrder } from '../../types/rinsely';
import { ORDER_STAGES } from '../../types/rinsely';
import { AnimatedSegmentControl } from '../ui/AnimatedSegmentControl';
import { BottomSheet, StatusBadge } from '../ui/GlassPrimitives';

interface OrdersScreenProps {
  orders: LaundryOrder[];
  onTrackOrder: (order: LaundryOrder) => void;
  onReorder: (order: LaundryOrder) => void;
}

export const OrdersScreen: React.FC<OrdersScreenProps> = ({
  orders,
  onTrackOrder,
  onReorder,
}) => {
  const [tab, setTab] = useState<'active' | 'completed' | 'cancelled'>('active');
  const [detailOrder, setDetailOrder] = useState<LaundryOrder | null>(null);

  const filtered = orders.filter((o) => o.status === tab);

  const handleDownloadReceipt = (order: LaundryOrder) => {
    const lines = [
      'RINSELY — Official Demo Receipt',
      '==============================',
      `Order ID: ${order.id}`,
      `Atelier: ${order.shopName}`,
      `Customer: ${order.customerName}`,
      `Date: ${order.createdAt}`,
      `Pickup Address: ${order.pickupAddress}`,
      '',
      'Items:',
      ...order.items.map(
        (i) => `  - ${i.quantity} x ${i.name} (${formatINR(i.unitPrice)}/${i.unit}) = ${formatINR(i.quantity * i.unitPrice)}`
      ),
      '',
      `Subtotal: ${formatINR(order.subtotal)}`,
      `Pickup & Delivery: ${order.pickupFee === 0 ? 'FREE' : formatINR(order.pickupFee)}`,
      `Discount: -${formatINR(order.discount)}`,
      `Total Paid (${order.paymentMethod.toUpperCase()}): ${formatINR(order.total)}`,
      '',
      'Thank you for choosing RINSELY — Laundry, effortlessly.',
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RINSELY-Receipt-${order.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rns-page-pad rns-animate-in">
      <div style={{ marginBottom: 16 }}>
        <h1 className="rns-type-page">Your orders</h1>
        <p className="rns-type-support" style={{ marginTop: 3 }}>
          Track your pickup, delivery, and past orders.
        </p>
      </div>

      {/* Liquid Glass Segmented Control */}
      <div style={{ marginBottom: 16 }}>
        <AnimatedSegmentControl
          layoutId="orders-tab-pill"
          ariaLabel="Order filter"
          value={tab}
          onChange={setTab}
          options={[
            { id: 'active', label: 'Active', count: orders.filter((o) => o.status === 'active').length },
            { id: 'completed', label: 'Past', count: orders.filter((o) => o.status === 'completed').length },
            { id: 'cancelled', label: 'Cancelled', count: orders.filter((o) => o.status === 'cancelled').length },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rns-card" style={{ padding: 28, textAlign: 'center' }}>
          <div style={{ fontSize: 15, fontWeight: 700 }}>No {tab} orders</div>
          <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 4 }}>
            Your {tab} laundry bookings will appear here.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((order) => {
            const stage = ORDER_STAGES[order.stageIndex];
            return (
              <div key={order.id} className="rns-card" style={{ padding: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <img
                    src={order.shopImage}
                    alt={order.shopName}
                    style={{ width: 54, height: 54, borderRadius: 15, objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--ink-graphite)' }}>
                        {order.shopName}
                      </span>
                      <StatusBadge
                        variant={order.status}
                        label={order.status === 'active' ? stage.shortLabel : undefined}
                      />
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
                      {order.id} · {order.serviceLabel}
                    </div>
                  </div>
                </div>

                {/* Pickup Date & Estimated Delivery */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 12,
                    marginTop: 10,
                    fontSize: 12,
                    color: '#3E5463',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Calendar size={13} color="#125BCE" />
                    Pickup: {order.pickupDate}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Clock size={13} color="#16B8A6" />
                    {order.estimatedCompletion}
                  </span>
                </div>

                <div
                  style={{
                    marginTop: 12,
                    paddingTop: 10,
                    borderTop: '1px solid rgba(32,35,49,0.06)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <div>
                    <span style={{ fontSize: 11, color: 'var(--ink-muted)', display: 'block' }}>Total</span>
                    <span style={{ fontSize: 15.5, fontWeight: 800 }}>{formatINR(order.total)}</span>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="rns-btn rns-btn-soft"
                        style={{ minHeight: 36, padding: '0 12px', fontSize: 12.5 }}
                        onClick={() => setDetailOrder(order)}
                      >
                        View details
                      </button>

                    {order.status === 'active' ? (
                      <button
                        type="button"
                        className="rns-btn rns-btn-primary"
                        style={{ minHeight: 36, padding: '0 14px', fontSize: 12.5 }}
                        onClick={() => onTrackOrder(order)}
                      >
                        Track order <ArrowRight size={13} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="rns-btn rns-btn-glass"
                        style={{ minHeight: 36, padding: '0 12px', fontSize: 12.5 }}
                        onClick={() => onReorder(order)}
                      >
                        <RotateCcw size={13} /> Reorder
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Order Details Bottom Sheet */}
      <BottomSheet
        open={Boolean(detailOrder)}
        onClose={() => setDetailOrder(null)}
        title={detailOrder ? `Order ${detailOrder.id}` : ''}
        subtitle={detailOrder?.shopName}
      >
        {detailOrder && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="rns-card" style={{ padding: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-muted)', marginBottom: 8 }}>
                ITEMS &amp; BREAKDOWN
              </div>
              {detailOrder.items.map((it) => (
                <div
                  key={it.name}
                  style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}
                >
                  <span>
                    {it.quantity} × {it.name}
                  </span>
                  <span style={{ fontWeight: 600 }}>{formatINR(it.quantity * it.unitPrice)}</span>
                </div>
              ))}
              <div style={{ height: 1, background: 'rgba(32,35,49,0.06)', margin: '8px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14.5, fontWeight: 800 }}>
                <span>Total Paid ({detailOrder.paymentMethod.toUpperCase()})</span>
                <span>{formatINR(detailOrder.total)}</span>
              </div>
            </div>

            <div className="rns-card" style={{ padding: 14, fontSize: 12.5, color: 'var(--ink-secondary)' }}>
              <div>
                <strong>Pickup:</strong> {detailOrder.pickupDate}, {detailOrder.pickupSlot}
              </div>
              <div style={{ marginTop: 4 }}>
                <strong>Address:</strong> {detailOrder.pickupAddress}
              </div>
              <div style={{ marginTop: 4 }}>
                <strong>Notes:</strong> {detailOrder.specialInstructions}
              </div>
            </div>

            <div className="rns-bento-2">
              <button
                type="button"
                className="rns-btn rns-btn-glass"
                onClick={() => handleDownloadReceipt(detailOrder)}
              >
                <Download size={15} /> Receipt
              </button>
              <button
                type="button"
                className="rns-btn rns-btn-primary"
                onClick={() => {
                  const target = detailOrder;
                  setDetailOrder(null);
                  onReorder(target);
                }}
              >
                <RotateCcw size={15} /> Reorder
              </button>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};
