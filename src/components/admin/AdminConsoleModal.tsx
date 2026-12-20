import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck2,
  MapPin,
  Plus,
  ShieldCheck,
  Store,
  Tag,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import type {
  OfferActionType,
  PartnerAccount,
  PartnerVerificationStatus,
  PromoOffer,
} from '../../types/rinsely';
import { OverlayPortal } from '../../context/OverlayContext';
import { useOverlayRegistration } from '../../context/overlayHooks';
import { formatMobileDisplay, isOfferCurrentlyValid } from '../../utils/authCrypto';

interface AdminConsoleModalProps {
  open: boolean;
  onClose: () => void;
  partnerAccounts: PartnerAccount[];
  onUpdatePartnerStatus: (
    partnerId: string,
    status: PartnerVerificationStatus,
    rejectionReason?: string
  ) => void;
  offers: PromoOffer[];
  onSaveOffer: (offer: PromoOffer) => void;
  onDeleteOffer: (offerId: string) => void;
  onToast: (msg: string) => void;
}

export const AdminConsoleModal: React.FC<AdminConsoleModalProps> = ({
  open,
  onClose,
  partnerAccounts,
  onUpdatePartnerStatus,
  offers,
  onSaveOffer,
  onDeleteOffer,
  onToast,
}) => {
  const [tab, setTab] = useState<'partners' | 'offers'>('partners');
  const [statusFilter, setStatusFilter] = useState<'all' | PartnerVerificationStatus>('all');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // New / Edit Offer Form
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [editingOfferId, setEditingOfferId] = useState<string | null>(null);
  const [offerHeadline, setOfferHeadline] = useState('');
  const [offerSubheadline, setOfferSubheadline] = useState('');
  const [offerDiscountLabel, setOfferDiscountLabel] = useState('15% OFF');
  const [offerCode, setOfferCode] = useState('RINSE15');
  const [offerDiscountType, setOfferDiscountType] = useState<'percent' | 'flat'>('percent');
  const [offerDiscountValue, setOfferDiscountValue] = useState(15);
  const [offerMinOrder, setOfferMinOrder] = useState(199);
  const [offerValidFrom, setOfferValidFrom] = useState('2026-12-01');
  const [offerValidUntil, setOfferValidUntil] = useState('2027-06-30');
  const [offerActionType, setOfferActionType] = useState<OfferActionType>('book-promo');
  const [offerTheme, setOfferTheme] = useState<PromoOffer['accentTheme']>('ocean');
  const [offerImage, setOfferImage] = useState('/images/svc-wash-fold.jpg');
  const { zIndex } = useOverlayRegistration('admin-console-modal', open, onClose, {
    hideBottomNav: true,
    hideBookingBar: true,
  });

  if (!open) return null;

  const filteredPartners = partnerAccounts.filter((p) =>
    statusFilter === 'all' ? true : p.verificationStatus === statusFilter
  );

  const pendingCount = partnerAccounts.filter((p) => p.verificationStatus === 'pending').length;

  const openNewOfferForm = () => {
    setEditingOfferId(null);
    setOfferHeadline('');
    setOfferSubheadline('');
    setOfferDiscountLabel('15% OFF');
    setOfferCode('RINSE15');
    setOfferDiscountType('percent');
    setOfferDiscountValue(15);
    setOfferMinOrder(199);
    setOfferValidFrom('2026-12-01');
    setOfferValidUntil('2027-06-30');
    setOfferActionType('book-promo');
    setOfferTheme('ocean');
    setOfferImage('/images/svc-wash-fold.jpg');
    setShowOfferForm(true);
  };

  const openEditOfferForm = (o: PromoOffer) => {
    setEditingOfferId(o.id);
    setOfferHeadline(o.headline);
    setOfferSubheadline(o.subheadline);
    setOfferDiscountLabel(o.discountLabel);
    setOfferCode(o.code);
    setOfferDiscountType(o.discountType === 'flat' ? 'flat' : 'percent');
    setOfferDiscountValue(o.discountValue);
    setOfferMinOrder(o.minOrderValue);
    setOfferValidFrom(o.validFrom);
    setOfferValidUntil(o.validUntil);
    setOfferActionType(o.actionType);
    setOfferTheme(o.accentTheme);
    setOfferImage(o.image);
    setShowOfferForm(true);
  };

  const handleSaveOfferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerHeadline.trim() || !offerCode.trim()) {
      onToast('Headline and promo code are required.');
      return;
    }
    const existing = offers.find((o) => o.id === editingOfferId);
    const saved: PromoOffer = {
      id: editingOfferId ?? `offer-${Date.now()}`,
      badge: existing?.badge ?? 'SPECIAL OFFER',
      headline: offerHeadline.trim(),
      subheadline: offerSubheadline.trim() || 'Limited-time RINSELY laundry offer.',
      discountLabel: offerDiscountLabel.trim() || 'SPECIAL',
      code: offerCode.trim().toUpperCase(),
      discountType: offerDiscountType,
      discountValue: Number(offerDiscountValue) || 0,
      minOrderValue: Number(offerMinOrder) || 0,
      image: offerImage,
      accentTheme: offerTheme,
      actionType: offerActionType,
      targetCategory: existing?.targetCategory ?? 'wash-fold',
      validFrom: offerValidFrom,
      validUntil: offerValidUntil,
      active: existing ? existing.active : true,
    };
    onSaveOffer(saved);
    setShowOfferForm(false);
    onToast(editingOfferId ? 'Offer updated!' : 'New offer published!');
  };

  return (
    <OverlayPortal>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="RINSELY Admin Review Console"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex,
          background: 'rgba(23, 45, 59, 0.45)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 16,
        }}
      >
      <div
        className="rns-glass-strong"
        style={{
          width: '100%',
          maxWidth: 720,
          maxHeight: '88dvh',
          borderRadius: 28,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          background: '#F5F8F7',
          boxShadow: '0 28px 64px -16px rgba(23, 45, 59, 0.35)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '18px 20px',
            background: '#FFFFFF',
            borderBottom: '1px solid rgba(23, 45, 59, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #125BCE 0%, #16B8A6 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
              }}
            >
              <ShieldCheck size={19} />
            </div>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--ink-graphite)' }}>
                RINSELY Admin Console
              </h2>
              <p style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                Partner verification &amp; promotional offer management
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Admin Console"
            className="rns-btn rns-btn-glass rns-btn-icon"
          >
            <X size={18} />
          </button>
        </div>

        {/* Main Tabs */}
        <div
          style={{
            padding: '12px 20px 0',
            display: 'flex',
            gap: 8,
            background: '#FFFFFF',
            borderBottom: '1px solid rgba(23, 45, 59, 0.06)',
          }}
        >
          <button
            type="button"
            onClick={() => setTab('partners')}
            style={{
              border: 'none',
              background: 'none',
              padding: '10px 14px',
              fontSize: 13.5,
              fontWeight: 700,
              cursor: 'pointer',
              color: tab === 'partners' ? '#125BCE' : 'var(--ink-muted)',
              borderBottom: tab === 'partners' ? '2.5px solid #125BCE' : '2.5px solid transparent',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
            }}
          >
            <Store size={15} />
            <span>Shop Applications</span>
            {pendingCount > 0 && (
              <span
                style={{
                  background: '#FF987D',
                  color: '#172D3B',
                  fontSize: 10.5,
                  fontWeight: 800,
                  padding: '2px 7px',
                  borderRadius: 99,
                }}
              >
                {pendingCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab('offers')}
            style={{
              border: 'none',
              background: 'none',
              padding: '10px 14px',
              fontSize: 13.5,
              fontWeight: 700,
              cursor: 'pointer',
              color: tab === 'offers' ? '#125BCE' : 'var(--ink-muted)',
              borderBottom: tab === 'offers' ? '2.5px solid #125BCE' : '2.5px solid transparent',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
            }}
          >
            <Tag size={15} />
            <span>Promotional Offers ({offers.length})</span>
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
          {tab === 'partners' ? (
            <div>
              {/* Filter Pills */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className="rns-btn"
                    style={{
                      minHeight: 34,
                      padding: '0 13px',
                      fontSize: 12,
                      borderRadius: 99,
                      background: statusFilter === st ? '#125BCE' : '#FFFFFF',
                      color: statusFilter === st ? '#FFFFFF' : 'var(--ink-secondary)',
                      textTransform: 'capitalize',
                    }}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {filteredPartners.map((p) => (
                  <div
                    key={p.id}
                    className="rns-card"
                    style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--ink-graphite)' }}>
                          {p.shopName}
                        </div>
                        <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 2 }}>
                          Owner: <strong>{p.ownerName}</strong> • {formatMobileDisplay(p.mobile)} • {p.email}
                        </div>
                      </div>

                      {p.verificationStatus === 'pending' && (
                        <span className="rns-pill" style={{ background: 'rgba(217, 119, 36, 0.14)', color: '#B45309' }}>
                          <Clock size={12} /> Pending
                        </span>
                      )}
                      {p.verificationStatus === 'approved' && (
                        <span className="rns-pill" style={{ background: 'rgba(22, 184, 166, 0.16)', color: '#0F766E' }}>
                          <CheckCircle2 size={12} /> Approved
                        </span>
                      )}
                      {p.verificationStatus === 'rejected' && (
                        <span className="rns-pill" style={{ background: 'rgba(217, 72, 72, 0.14)', color: '#B91C1C' }}>
                          <XCircle size={12} /> Rejected
                        </span>
                      )}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 12,
                        fontSize: 12,
                        color: 'var(--ink-muted)',
                        padding: '8px 12px',
                        borderRadius: 12,
                        background: 'var(--bg-pearl)',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <MapPin size={13} color="#125BCE" /> {p.address}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <FileCheck2 size={13} color="#16B8A6" />
                        {p.gstStatus === 'registered' ? `GSTIN: ${p.gstin}` : 'GST Unregistered'}
                      </span>
                      <span style={{ color: p.mobileVerified ? '#16B8A6' : '#B91C1C', fontWeight: 600 }}>
                        {p.mobileVerified ? 'OTP Verified' : 'OTP Pending'}
                      </span>
                    </div>

                    {p.verificationStatus === 'rejected' && p.rejectionReason && (
                      <div style={{ fontSize: 12, color: '#B91C1C' }}>
                        <strong>Rejection note:</strong> {p.rejectionReason}
                      </div>
                    )}

                    {rejectingId === p.id ? (
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <input
                          className="rns-input"
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Reason for rejection (e.g. Invalid GSTIN certificate)"
                          style={{ flex: 1, minWidth: 200, padding: '9px 12px', fontSize: 12.5 }}
                        />
                        <button
                          type="button"
                          className="rns-btn"
                          style={{ minHeight: 36, padding: '0 14px', fontSize: 12, background: '#D94848', color: '#fff' }}
                          onClick={() => {
                            onUpdatePartnerStatus(
                              p.id,
                              'rejected',
                              rejectReason.trim() || 'Business verification details incomplete.'
                            );
                            setRejectingId(null);
                            setRejectReason('');
                            onToast(`${p.shopName} marked as Rejected.`);
                          }}
                        >
                          Confirm Reject
                        </button>
                        <button
                          type="button"
                          className="rns-btn rns-btn-glass"
                          style={{ minHeight: 36, padding: '0 12px', fontSize: 12 }}
                          onClick={() => {
                            setRejectingId(null);
                            setRejectReason('');
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {p.verificationStatus !== 'approved' && (
                          <button
                            type="button"
                            className="rns-btn"
                            style={{
                              minHeight: 36,
                              padding: '0 14px',
                              fontSize: 12.5,
                              background: '#16B8A6',
                              color: '#FFFFFF',
                            }}
                            onClick={() => {
                              onUpdatePartnerStatus(p.id, 'approved');
                              onToast(`${p.shopName} approved for Partner Dashboard!`);
                            }}
                          >
                            <CheckCircle2 size={14} /> Approve Shop
                          </button>
                        )}
                        {p.verificationStatus !== 'rejected' && (
                          <button
                            type="button"
                            className="rns-btn rns-btn-glass"
                            style={{
                              minHeight: 36,
                              padding: '0 14px',
                              fontSize: 12.5,
                              color: '#B91C1C',
                            }}
                            onClick={() => {
                              setRejectingId(p.id);
                              setRejectReason('');
                            }}
                          >
                            <XCircle size={14} /> Reject
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                  Only active, non-expired offers are shown to customers.
                </div>
                <button
                  type="button"
                  className="rns-btn rns-btn-primary"
                  style={{ minHeight: 36, padding: '0 14px', fontSize: 12.5 }}
                  onClick={openNewOfferForm}
                >
                  <Plus size={14} /> Add Offer
                </button>
              </div>

              {showOfferForm && (
                <form
                  onSubmit={handleSaveOfferSubmit}
                  className="rns-card"
                  style={{ padding: 16, marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 10 }}
                >
                  <div style={{ fontSize: 14.5, fontWeight: 800 }}>
                    {editingOfferId ? 'Edit Promotional Offer' : 'Create Promotional Offer'}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <input
                      className="rns-input"
                      value={offerHeadline}
                      onChange={(e) => setOfferHeadline(e.target.value)}
                      placeholder="Headline (e.g. Fresh Start!)"
                    />
                    <input
                      className="rns-input"
                      value={offerCode}
                      onChange={(e) => setOfferCode(e.target.value.toUpperCase())}
                      placeholder="Promo Code (e.g. FRESH20)"
                    />
                  </div>

                  <input
                    className="rns-input"
                    value={offerSubheadline}
                    onChange={(e) => setOfferSubheadline(e.target.value)}
                    placeholder="Short description"
                  />

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                    <input
                      className="rns-input"
                      value={offerDiscountLabel}
                      onChange={(e) => setOfferDiscountLabel(e.target.value)}
                      placeholder="Badge (e.g. 20% OFF)"
                    />
                    <select
                      className="rns-input"
                      value={offerDiscountType}
                      onChange={(e) => setOfferDiscountType(e.target.value as 'percent' | 'flat')}
                    >
                      <option value="percent">Percentage (%)</option>
                      <option value="flat">Flat (₹)</option>
                    </select>
                    <input
                      type="number"
                      className="rns-input"
                      value={offerDiscountValue}
                      onChange={(e) => setOfferDiscountValue(Number(e.target.value))}
                      placeholder="Value"
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                    <div>
                      <label style={{ fontSize: 11, color: 'var(--ink-muted)' }}>Valid From</label>
                      <input
                        type="date"
                        className="rns-input"
                        value={offerValidFrom}
                        onChange={(e) => setOfferValidFrom(e.target.value)}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: 11, color: 'var(--ink-muted)' }}>Valid Until</label>
                      <input
                        type="date"
                        className="rns-input"
                        value={offerValidUntil}
                        onChange={(e) => setOfferValidUntil(e.target.value)}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: 11, color: 'var(--ink-muted)' }}>Min Order (₹)</label>
                      <input
                        type="number"
                        className="rns-input"
                        value={offerMinOrder}
                        onChange={(e) => setOfferMinOrder(Number(e.target.value))}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
                    <button
                      type="button"
                      className="rns-btn rns-btn-glass"
                      style={{ minHeight: 36, padding: '0 14px', fontSize: 12.5 }}
                      onClick={() => setShowOfferForm(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rns-btn rns-btn-primary"
                      style={{ minHeight: 36, padding: '0 16px', fontSize: 12.5 }}
                    >
                      Save Offer
                    </button>
                  </div>
                </form>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {offers.map((o) => {
                  const currentlyLive = isOfferCurrentlyValid(o);
                  return (
                    <div
                      key={o.id}
                      className="rns-card"
                      style={{
                        padding: 14,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 220, flex: 1 }}>
                        <img
                          src={o.image}
                          alt={o.headline}
                          style={{ width: 52, height: 52, borderRadius: 14, objectFit: 'cover', flexShrink: 0 }}
                        />
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 14.5, fontWeight: 800 }}>{o.headline}</span>
                            <span
                              className="rns-pill"
                              style={{
                                background: currentlyLive ? 'rgba(22, 184, 166, 0.16)' : 'rgba(217, 72, 72, 0.12)',
                                color: currentlyLive ? '#0F766E' : '#B91C1C',
                              }}
                            >
                              {currentlyLive ? 'Live' : !o.active ? 'Paused' : 'Expired'}
                            </span>
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>
                            Code: <strong>{o.code}</strong> • {o.discountLabel} • Min ₹{o.minOrderValue}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Calendar size={11} /> {o.validFrom} to {o.validUntil}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button
                          type="button"
                          className="rns-btn rns-btn-glass"
                          style={{ minHeight: 34, padding: '0 12px', fontSize: 12 }}
                          onClick={() => onSaveOffer({ ...o, active: !o.active })}
                        >
                          {o.active ? 'Pause' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          className="rns-btn rns-btn-glass"
                          style={{ minHeight: 34, padding: '0 12px', fontSize: 12 }}
                          onClick={() => openEditOfferForm(o)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          aria-label="Delete offer"
                          className="rns-btn rns-btn-glass"
                          style={{ minHeight: 34, padding: '0 10px', color: '#B91C1C' }}
                          onClick={() => onDeleteOffer(o.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
    </OverlayPortal>
  );
};
