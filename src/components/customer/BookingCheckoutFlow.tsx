import React, { useMemo, useState } from 'react';
import {
  Banknote,
  Calendar,
  ChevronLeft,
  Clock,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  Smartphone,
  Sparkles,
  Tag,
} from 'lucide-react';
import { SERVICE_CATEGORIES, formatINR } from '../../data/mockData';
import type {
  LaundryOrder,
  LaundryShop,
  OrderLineItem,
  PaymentMethodType,
  PromoOffer,
  SavedAddress,
  ServiceCategoryId,
} from '../../types/rinsely';
import { computeOfferDiscount } from '../../utils/authCrypto';
import { OverlayPortal } from '../../context/OverlayContext';
import { useOverlayRegistration } from '../../context/overlayHooks';
import { useUISound } from '../../hooks/useUISound';
import { StatusBadge, SuccessAnimation } from '../ui/GlassPrimitives';
import { SuccessButton, type SuccessButtonState } from '../ui/SuccessButton';

interface BookingCheckoutFlowProps {
  shop: LaundryShop;
  initialCategory: ServiceCategoryId;
  addresses: SavedAddress[];
  userName: string;
  activeOffer?: PromoOffer | null;
  onClose: () => void;
  onOrderCreated: (order: LaundryOrder) => void;
  onOpenTracking: (order: LaundryOrder) => void;
}

export const BookingCheckoutFlow: React.FC<BookingCheckoutFlowProps> = ({
  shop,
  initialCategory,
  addresses,
  userName,
  activeOffer = null,
  onClose,
  onOrderCreated,
  onOpenTracking,
}) => {
  const [step, setStep] = useState<'configure' | 'checkout' | 'success'>('configure');
  const [selectedService, setSelectedService] = useState<ServiceCategoryId>(initialCategory);
  const { zIndex } = useOverlayRegistration('booking-checkout-flow', true, onClose, {
    hideBottomNav: true,
    hideBookingBar: true,
  });

  const [quantities, setQuantities] = useState<Record<string, number>>(() => {
    const firstItem = shop.priceList.find((p) => p.categoryId === initialCategory) ?? shop.priceList[0];
    return firstItem ? { [firstItem.id]: 2 } : {};
  });

  const [instructions, setInstructions] = useState('');
  const [selectedAddressId, setSelectedAddressId] = useState(
    addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? ''
  );
  const [pickupDate, setPickupDate] = useState('Today');
  const [pickupSlot, setPickupSlot] = useState('5:00 PM – 6:00 PM');
  const [deliverySpeed, setDeliverySpeed] = useState<'standard' | 'express'>('standard');
  const [applyPromo, setApplyPromo] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('upi');
  const [upiId, setUpiId] = useState('aarav@okicici');
  const { play } = useUISound();
  const [bookingState, setBookingState] = useState<SuccessButtonState>('idle');
  const [createdOrder, setCreatedOrder] = useState<LaundryOrder | null>(null);

  const lineItems: OrderLineItem[] = useMemo(() => {
    return shop.priceList
      .filter((p) => (quantities[p.id] ?? 0) > 0)
      .map((p) => ({
        name: p.name,
        unit: p.unit,
        quantity: quantities[p.id],
        unitPrice: p.price,
      }));
  }, [shop.priceList, quantities]);

  const subtotal = useMemo(
    () => lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
    [lineItems]
  );

  const freePickupUnlocked = Boolean(
    applyPromo && activeOffer?.freePickupPerk && subtotal >= activeOffer.minOrderValue
  );
  const pickupFee = freePickupUnlocked || subtotal >= 299 ? 0 : 29;
  const expressFee =
    deliverySpeed === 'express'
      ? applyPromo && activeOffer?.code === 'EXPRESS0' && subtotal >= activeOffer.minOrderValue
        ? 0
        : 79
      : 0;
  const discount = applyPromo
    ? activeOffer
      ? computeOfferDiscount(activeOffer, subtotal)
      : subtotal >= 200
        ? 60
        : 0
    : 0;
  const total = Math.max(0, subtotal + pickupFee + expressFee - discount);
  const promoCodeLabel = activeOffer ? activeOffer.code : 'RINSE60';
  const promoAppliedBenefit = activeOffer
    ? freePickupUnlocked
      ? 'Free doorstep pickup applied'
      : activeOffer.code === 'EXPRESS0' && subtotal >= activeOffer.minOrderValue
        ? 'Free 12-hr express upgrade'
        : discount > 0
          ? `${activeOffer.discountLabel} • Saving ${formatINR(discount)}`
          : `Add ${formatINR(Math.max(0, activeOffer.minOrderValue - subtotal))} more (Min ${formatINR(activeOffer.minOrderValue)})`
    : 'Save ₹60 on orders ₹200+';

  const adjustQty = (id: string, delta: number) => {
    if (delta > 0) play('addService');
    else play('tap');
    setQuantities((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  const handleConfirmOrder = () => {
    if (bookingState === 'loading' || bookingState === 'success') return;
    setBookingState('loading');
    play('tap');

    const addr = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];
    const svc = SERVICE_CATEGORIES.find((c) => c.id === selectedService);

    setTimeout(() => {
      try {
        const newOrder: LaundryOrder = {
          id: `RNS-${Math.floor(8500 + Math.random() * 1400)}`,
          shopId: shop.id,
          shopName: shop.name,
          shopImage: shop.image,
          customerName: userName,
          customerPhone: '+91 98450 22190',
          serviceCategory: selectedService,
          serviceLabel: svc?.name ?? 'Laundry Care',
          items: lineItems,
          specialInstructions: instructions.trim() || 'Standard fabric-safe care',
          pickupAddress: addr?.address ?? 'Indiranagar, Bengaluru',
          pickupDate,
          pickupSlot,
          deliverySpeed,
          subtotal,
          pickupFee: pickupFee + expressFee,
          discount,
          total,
          paymentMethod,
          paymentStatus: paymentMethod === 'cod' ? 'pending_cod' : 'paid',
          status: 'active',
          stageIndex: 0,
          estimatedCompletion: deliverySpeed === 'express' ? 'Tomorrow, 10:00 AM' : 'Tomorrow, 6:30 PM',
          createdAt: 'Just now',
          rider: {
            name: 'Karthik Rao',
            phone: '+91 99001 44512',
            vehicle: 'Electric Scooter • KA 03 EV 4192',
            rating: 4.9,
          },
        };
        setCreatedOrder(newOrder);
        onOrderCreated(newOrder);
        setBookingState('success');
        play(paymentMethod === 'cod' ? 'confirm' : 'success');

        setTimeout(() => {
          setStep('success');
        }, 620);
      } catch {
        setBookingState('error');
        play('error');
      }
    }, 520);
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
            zIndex: 10,
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            onClick={() => (step === 'checkout' ? setStep('configure') : onClose())}
            className="rns-btn rns-btn-soft rns-btn-icon"
            style={{ width: 36, height: 36 }}
            aria-label="Back"
          >
            <ChevronLeft size={18} />
          </button>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink-graphite)' }}>
              {step === 'configure'
                ? 'Schedule Pickup'
                : step === 'checkout'
                  ? 'Checkout & Payment'
                  : 'Booking Confirmed'}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{shop.name}</div>
          </div>
          <StatusBadge variant="demo" label="Demo" />
        </div>

        <div className="rns-scroll-area" style={{ padding: '16px 18px 28px' }}>
          {step === 'configure' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Service Category Selection */}
              <div>
                <label className="rns-type-card" style={{ display: 'block', marginBottom: 10 }}>
                  What needs a refresh?
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {shop.services.map((catId) => {
                    const cat = SERVICE_CATEGORIES.find((c) => c.id === catId);
                    if (!cat) return null;
                    const active = selectedService === catId;
                    return (
                      <button
                        key={catId}
                        type="button"
                        onClick={() => setSelectedService(catId)}
                        className="rns-btn"
                        style={{
                          minHeight: 36,
                          padding: '8px 14px',
                          borderRadius: 99,
                          fontSize: 12.5,
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                          background: active
                            ? 'linear-gradient(135deg, #125BCE 0%, #2878F0 100%)'
                            : 'rgba(255, 255, 255, 0.92)',
                          color: active ? '#FFFFFF' : '#172D3B',
                          border: active ? '1px solid transparent' : '1px solid rgba(23, 45, 59, 0.10)',
                        }}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clothing Categories & Quantities */}
              <div>
                <label className="rns-type-card" style={{ display: 'block', marginBottom: 10 }}>
                  How much are we picking up?
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {shop.priceList.map((item) => {
                    const qty = quantities[item.id] ?? 0;
                    return (
                      <div
                        key={item.id}
                        className="rns-card"
                        style={{
                          padding: '11px 14px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                          border: qty > 0 ? '1px solid rgba(85,119,255,0.35)' : undefined,
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink-graphite)' }}>
                            {item.name}
                          </div>
                          <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                            {formatINR(item.price)} / {item.unit}
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <button
                            type="button"
                            onClick={() => adjustQty(item.id, -1)}
                            disabled={qty === 0}
                            className="rns-btn rns-btn-soft rns-btn-icon"
                            style={{ width: 30, height: 30 }}
                            aria-label={`Decrease ${item.name}`}
                          >
                            <Minus size={14} />
                          </button>
                          <span style={{ minWidth: 18, textAlign: 'center', fontWeight: 700, fontSize: 14 }}>
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustQty(item.id, 1)}
                            className="rns-btn rns-btn-primary rns-btn-icon"
                            style={{ width: 30, height: 30 }}
                            aria-label={`Increase ${item.name}`}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Special Instructions */}
              <div>
                <label className="rns-type-card" style={{ display: 'block', marginBottom: 8 }}>
                  Any care notes?
                </label>
                <textarea
                  className="rns-input"
                  rows={2}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="e.g., No starch on collars, gentle detergent for linen…"
                  style={{ resize: 'none' }}
                />
              </div>

              {/* Pickup Address */}
              <div>
                <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-graphite)', display: 'block', marginBottom: 8 }}>
                  4. Pickup Address
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {addresses.map((addr) => {
                    const active = selectedAddressId === addr.id;
                    return (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => setSelectedAddressId(addr.id)}
                        className="rns-card"
                        style={{
                          textAlign: 'left',
                          padding: 12,
                          cursor: 'pointer',
                          border: active ? '1.5px solid var(--accent-blue)' : undefined,
                          background: active ? 'rgba(85,119,255,0.06)' : undefined,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700 }}>
                          <MapPin size={14} color="#125BCE" /> {addr.label}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 3 }}>
                          {addr.address}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date & Time Slot */}
              <div>
                <label className="rns-type-card" style={{ display: 'block', marginBottom: 10 }}>
                  When should we pick up?
                </label>
                <div className="rns-hscroll" style={{ marginBottom: 10 }}>
                  {['Today', 'Tomorrow', 'Thu, 11 Dec'].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setPickupDate(d)}
                      className="rns-btn"
                      style={{
                        padding: '8px 14px',
                        borderRadius: 14,
                        fontSize: 12,
                        background: pickupDate === d ? 'var(--accent-blue)' : '#FFFFFF',
                        color: pickupDate === d ? '#fff' : 'var(--ink-secondary)',
                        border: '1px solid rgba(32,35,49,0.08)',
                      }}
                    >
                      <Calendar size={13} /> {d}
                    </button>
                  ))}
                </div>
                <div className="rns-hscroll">
                  {['9:00 AM – 10:00 AM', '1:00 PM – 2:00 PM', '5:00 PM – 6:00 PM', '7:30 PM – 8:30 PM'].map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setPickupSlot(slot)}
                      className="rns-btn"
                      style={{
                        padding: '8px 13px',
                        borderRadius: 14,
                        fontSize: 12,
                        whiteSpace: 'nowrap',
                        background: pickupSlot === slot ? 'var(--ink-graphite)' : '#FFFFFF',
                        color: pickupSlot === slot ? '#fff' : 'var(--ink-secondary)',
                        border: '1px solid rgba(32,35,49,0.08)',
                      }}
                    >
                      <Clock size={13} /> {slot}
                    </button>
                  ))}
                </div>
              </div>

              {/* Delivery Preference */}
              <div>
                <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-graphite)', display: 'block', marginBottom: 8 }}>
                  6. Delivery Speed
                </label>
                <div className="rns-bento-2">
                  {[
                    { id: 'standard' as const, title: 'Standard Care', sub: '24 hrs • Free' },
                    { id: 'express' as const, title: 'Express Priority', sub: '12 hrs • +₹79' },
                  ].map((opt) => {
                    const active = deliverySpeed === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDeliverySpeed(opt.id)}
                        className="rns-card"
                        style={{
                          padding: 12,
                          textAlign: 'left',
                          cursor: 'pointer',
                          border: active ? '1.5px solid var(--accent-blue)' : undefined,
                          background: active ? 'rgba(85,119,255,0.06)' : undefined,
                        }}
                      >
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{opt.title}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>{opt.sub}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 'checkout' && (
            <div className="rns-animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Service Breakdown */}
              <div className="rns-card" style={{ padding: 16 }}>
                <h4 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Order Breakdown</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {lineItems.map((item) => (
                    <div
                      key={item.name}
                      style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--ink-secondary)' }}
                    >
                      <span>
                        {item.quantity} × {item.name}
                      </span>
                      <span style={{ fontWeight: 600, color: 'var(--ink-graphite)' }}>
                        {formatINR(item.quantity * item.unitPrice)}
                      </span>
                    </div>
                  ))}
                  <div style={{ height: 1, background: 'rgba(32,35,49,0.06)', margin: '4px 0' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--ink-secondary)' }}>
                    <span>Pickup &amp; Delivery</span>
                    <span style={{ color: pickupFee === 0 ? 'var(--success-mint)' : 'var(--ink-graphite)', fontWeight: 600 }}>
                      {pickupFee === 0 ? 'FREE' : formatINR(pickupFee)}
                    </span>
                  </div>
                  {expressFee > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--ink-secondary)' }}>
                      <span>Express 12-hr Priority</span>
                      <span style={{ fontWeight: 600 }}>{formatINR(expressFee)}</span>
                    </div>
                  )}
                  {discount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--success-mint)' }}>
                      <span>Promo ({promoCodeLabel})</span>
                      <span style={{ fontWeight: 700 }}>−{formatINR(discount)}</span>
                    </div>
                  )}
                  <div style={{ height: 1, background: 'rgba(32,35,49,0.08)', margin: '4px 0' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <span style={{ fontSize: 15, fontWeight: 700 }}>Total Payable</span>
                    <span style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent-blue)' }}>
                      {formatINR(total)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Promo Toggle */}
              <button
                type="button"
                onClick={() => setApplyPromo(!applyPromo)}
                className="rns-card"
                style={{
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  border: applyPromo ? '1px solid rgba(22,163,110,0.4)' : undefined,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Tag size={17} color="#16A36E" />
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>
                      {promoCodeLabel} {applyPromo ? 'Applied' : 'Promo'}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{promoAppliedBenefit}</div>
                  </div>
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: applyPromo ? '#16A36E' : 'var(--accent-blue)' }}>
                  {applyPromo ? 'Applied' : 'Apply'}
                </span>
              </button>

              {/* Payment Methods (UPI / Card / COD) */}
              <div>
                <h4 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>Payment Method</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    {
                      id: 'upi' as PaymentMethodType,
                      title: 'UPI (GPay, PhonePe, Paytm)',
                      sub: 'Instant zero-fee confirmation',
                      icon: <Smartphone size={18} color="#125BCE" />,
                    },
                    {
                      id: 'card' as PaymentMethodType,
                      title: 'Credit / Debit Card',
                      sub: 'HDFC Visa •••• 4821',
                      icon: <CreditCard size={18} color="#16B8A6" />,
                    },
                    {
                      id: 'cod' as PaymentMethodType,
                      title: 'Cash / UPI on Delivery',
                      sub: 'Pay when garments are delivered',
                      icon: <Banknote size={18} color="#16A36E" />,
                    },
                  ].map((pm) => {
                    const active = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className="rns-card"
                        style={{
                          padding: 14,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          cursor: 'pointer',
                          textAlign: 'left',
                          border: active ? '1.5px solid var(--accent-blue)' : undefined,
                          background: active ? 'rgba(85,119,255,0.06)' : undefined,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div
                            style={{
                              width: 38,
                              height: 38,
                              borderRadius: 12,
                              background: 'var(--bg-pearl)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            {pm.icon}
                          </div>
                          <div>
                            <div style={{ fontSize: 13.5, fontWeight: 700 }}>{pm.title}</div>
                            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{pm.sub}</div>
                          </div>
                        </div>
                        <div
                          style={{
                            width: 18,
                            height: 18,
                            borderRadius: '50%',
                            border: active ? '5px solid var(--accent-blue)' : '2px solid var(--ink-muted)',
                          }}
                        />
                      </button>
                    );
                  })}
                </div>

                {paymentMethod === 'upi' && (
                  <div style={{ marginTop: 10 }}>
                    <input
                      className="rns-input"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="Enter UPI ID (e.g., name@okicici)"
                    />
                  </div>
                )}
              </div>

              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 14,
                  background: 'rgba(85, 119, 255, 0.08)',
                  fontSize: 11.5,
                  color: 'var(--ink-secondary)',
                }}
              >
                Simulated Checkout: No real money is charged in this interactive prototype.
              </div>
            </div>
          )}

          {step === 'success' && createdOrder && (
            <SuccessAnimation
              title="You're all set."
              subtitle={`Booking ${createdOrder.id} is confirmed with ${shop.name}. ${createdOrder.rider?.name} will arrive during ${createdOrder.pickupSlot}.`}
              primaryActionLabel="Track order"
              onPrimaryAction={() => onOpenTracking(createdOrder)}
              secondaryActionLabel="Done"
              onSecondaryAction={onClose}
            />
          )}
        </div>

        {/* Docked Bottom CTA */}
        {step !== 'success' && (
          <div className="rns-sheet-footer">
            <div
              className="rns-glass-strong"
              style={{
                padding: '10px 14px',
                borderRadius: 26,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div>
                <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                  {lineItems.length} item type{lineItems.length === 1 ? '' : 's'}
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--ink-graphite)' }}>
                  {formatINR(total)}
                </div>
              </div>
              {step === 'configure' ? (
                <button
                  type="button"
                  disabled={lineItems.length === 0}
                  className="rns-btn rns-btn-primary"
                  style={{ padding: '13px 22px' }}
                  onClick={() => setStep('checkout')}
                >
                  Continue to Pay
                </button>
              ) : (
                <SuccessButton
                  state={bookingState}
                  idleLabel={
                    <>
                      <Sparkles size={15} />
                      <span>{paymentMethod === 'cod' ? 'Confirm booking' : `Pay ${formatINR(total)}`}</span>
                    </>
                  }
                  loadingLabel="Confirming..."
                  successLabel="Booking confirmed!"
                  errorLabel="Retry booking"
                  onClick={handleConfirmOrder}
                  style={{ padding: '0 22px' }}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
    </OverlayPortal>
  );
};
