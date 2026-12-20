import React, { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronLeft,
  Clock,
  FileCheck2,
  Gavel,
  Lock,
  Plus,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { formatINR } from '../../data/mockData';
import type {
  DisputeCategory,
  GarmentRecord,
  GarmentVaultStage,
  PreExistingTag,
  ResolutionType,
  VaultPerspective,
  VaultPhoto,
} from '../../types/rinsely';
import { OverlayPortal } from '../../context/OverlayContext';
import { useOverlayRegistration } from '../../context/overlayHooks';
import { BottomSheet, StatusBadge } from '../ui/GlassPrimitives';

interface ClothCareVaultProps {
  records: GarmentRecord[];
  initialPerspective?: VaultPerspective;
  initialRecordId?: string | null;
  onUpdateRecord: (updated: GarmentRecord) => void;
  onCreateRecord: (created: GarmentRecord) => void;
  onClose: () => void;
  onToast: (msg: string) => void;
}

const PRE_EXISTING_TAGS: { id: PreExistingTag; label: string }[] = [
  { id: 'stain', label: 'Existing Stain' },
  { id: 'tear', label: 'Minor Tear / Snag' },
  { id: 'fading', label: 'Color Fading' },
  { id: 'loose-button', label: 'Loose Button' },
  { id: 'delicate-trim', label: 'Delicate Trim' },
];

const DISPUTE_CATEGORIES: DisputeCategory[] = [
  'Color Bleed / Fading',
  'Fabric Tear / Snag',
  'Shrinkage',
  'Residual Stain',
  'Button / Hardware',
  'Other',
];

const RESOLUTION_OPTIONS: { id: ResolutionType; label: string }[] = [
  { id: 'service_refund', label: 'Service Refund' },
  { id: 'repair_reimbursement', label: 'Repair Reimbursement' },
  { id: 'replacement', label: 'Garment Replacement' },
  { id: 'mutual_compensation', label: 'Mutually Agreed Compensation' },
  { id: 'no_penalty', label: 'No Penalty (Pre-existing / Unproven)' },
];

const STAGE_META: Record<GarmentVaultStage, { label: string; bg: string; color: string }> = {
  awaiting_customer_approval: {
    label: 'Awaiting Approval',
    bg: 'rgba(255, 206, 170, 0.45)',
    color: '#9A4D08',
  },
  in_processing: {
    label: 'In Care',
    bg: 'rgba(57, 123, 255, 0.14)',
    color: '#397BFF',
  },
  special_care_needed: {
    label: 'Special Care Alert',
    bg: 'rgba(200, 243, 107, 0.45)',
    color: '#172D3B',
  },
  final_qc_pending: {
    label: 'Final QC Pending',
    bg: 'rgba(101, 229, 232, 0.32)',
    color: '#0B6E75',
  },
  delivered_unconfirmed: {
    label: 'Confirm Delivery',
    bg: 'rgba(169, 235, 211, 0.45)',
    color: '#127A54',
  },
  confirmed_ok: {
    label: 'Protected & Confirmed',
    bg: 'rgba(169, 235, 211, 0.55)',
    color: '#127A54',
  },
  dispute_open: {
    label: 'Dispute Under Review',
    bg: 'rgba(255, 142, 158, 0.35)',
    color: '#B5223D',
  },
  dispute_resolved: {
    label: 'Resolved',
    bg: 'rgba(169, 235, 211, 0.5)',
    color: '#127A54',
  },
};

const nowTimestamp = () => {
  const d = new Date();
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' IST';
};

export const ClothCareVault: React.FC<ClothCareVaultProps> = ({
  records,
  initialPerspective = 'customer',
  initialRecordId = null,
  onUpdateRecord,
  onCreateRecord,
  onClose,
  onToast,
}) => {
  const [perspective, setPerspective] = useState<VaultPerspective>(initialPerspective);
  const [selectedId, setSelectedId] = useState<string | null>(initialRecordId);
  const { zIndex } = useOverlayRegistration('clothcare-vault-modal', true, onClose, {
    hideBottomNav: true,
    hideBookingBar: true,
  });
  const [dossierTab, setDossierTab] = useState<'before' | 'during' | 'after' | 'dispute'>('before');
  const [showNewModal, setShowNewModal] = useState(false);

  // New Garment Form State
  const [newName, setNewName] = useState('');
  const [newFabric, setNewFabric] = useState('');
  const [newColor, setNewColor] = useState('');
  const [newTags, setNewTags] = useState<PreExistingTag[]>([]);
  const [newIssueNotes, setNewIssueNotes] = useState('');
  const [newCare, setNewCare] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState('/images/hero-fabric.jpg');

  // Partner During/After State
  const [duringIssueInput, setDuringIssueInput] = useState('');
  const [qcNotesInput, setQcNotesInput] = useState('Passed daylight stain & finish check.');

  // Dispute Forms State
  const [showReportForm, setShowReportForm] = useState(false);
  const [disputeCategory, setDisputeCategory] = useState<DisputeCategory>('Color Bleed / Fading');
  const [disputeDesc, setDisputeDesc] = useState('');
  const [disputePhotoUrl, setDisputePhotoUrl] = useState('/images/hero-fabric.jpg');

  const [partnerStmt, setPartnerStmt] = useState('');
  const [partnerPhotoUrl, setPartnerPhotoUrl] = useState('/images/shop-steam.jpg');

  const [resType, setResType] = useState<ResolutionType>('service_refund');
  const [resAmount, setResAmount] = useState('250');
  const [resReason, setResReason] = useState('');

  const selectedRecord = records.find((r) => r.id === selectedId) ?? null;

  const handlePhotoFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setter(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateGarment = () => {
    if (!newName.trim()) return;
    const ts = nowTimestamp();
    const record: GarmentRecord = {
      id: `GRM-${Math.floor(105 + Math.random() * 890)}`,
      orderId: 'RNS-8492',
      garmentName: newName.trim(),
      fabricType: newFabric.trim() || 'Fine Cotton / Blend',
      color: newColor.trim() || 'Pearl White',
      shopName: 'Atelier Blanc Care',
      customerName: 'Aarav Kapoor',
      stage: 'awaiting_customer_approval',
      existingIssues: newTags,
      existingIssueNotes: newIssueNotes.trim() || 'No visible pre-existing tears or stains.',
      careInstructions: newCare.trim() || 'Gentle 30°C wash & steam press.',
      customerApprovedPreWash: false,
      processingLocation: 'Intake Bench 01',
      finalQcPassed: false,
      customerConfirmedDelivery: false,
      beforePhotos: [
        {
          id: `ph-${Date.now()}`,
          url: newPhotoUrl,
          phase: 'before',
          caption: 'Original intake photograph',
          timestamp: `Today, ${ts}`,
          immutableHash: `SHA256:${Math.random().toString(16).slice(2, 6).toUpperCase()}...9F2A`,
        },
      ],
      afterPhotos: [],
      timeline: [
        {
          id: `tl-${Date.now()}`,
          actor: perspective === 'partner' ? 'Partner' : 'Customer',
          title: 'Garment Record & Pre-Service Photo Saved',
          detail: `Original condition archived with care instructions.`,
          timestamp: ts,
        },
      ],
    };
    onCreateRecord(record);
    setShowNewModal(false);
    setNewName('');
    setNewFabric('');
    setNewColor('');
    setNewTags([]);
    setNewIssueNotes('');
    setNewCare('');
    setSelectedId(record.id);
    setDossierTab('before');
    onToast(`Garment ${record.id} added to ClothCare Vault`);
  };

  const approvePreWash = (rec: GarmentRecord) => {
    const ts = nowTimestamp();
    onUpdateRecord({
      ...rec,
      customerApprovedPreWash: true,
      customerApprovedAt: ts,
      stage: 'in_processing',
      timeline: [
        ...rec.timeline,
        {
          id: `tl-${Date.now()}`,
          actor: 'Customer',
          title: 'Pre-Service Inspection Approved',
          detail: 'Customer reviewed original photos & care instructions.',
          timestamp: ts,
        },
      ],
    });
    onToast('Pre-wash inspection approved');
  };

  const flagDuringIssue = (rec: GarmentRecord) => {
    if (!duringIssueInput.trim()) return;
    const ts = nowTimestamp();
    onUpdateRecord({
      ...rec,
      stage: 'special_care_needed',
      newlyIdentifiedIssue: duringIssueInput.trim(),
      specialCareApprovalStatus: 'pending',
      timeline: [
        ...rec.timeline,
        {
          id: `tl-${Date.now()}`,
          actor: 'Partner',
          title: 'Special Care Alert Sent',
          detail: duringIssueInput.trim(),
          timestamp: ts,
        },
      ],
    });
    setDuringIssueInput('');
    onToast('Customer notified for special care approval');
  };

  const respondSpecialCare = (rec: GarmentRecord, decision: 'approved' | 'declined') => {
    const ts = nowTimestamp();
    onUpdateRecord({
      ...rec,
      specialCareApprovalStatus: decision,
      stage: decision === 'approved' ? 'in_processing' : 'final_qc_pending',
      timeline: [
        ...rec.timeline,
        {
          id: `tl-${Date.now()}`,
          actor: 'Customer',
          title: `Special Care ${decision === 'approved' ? 'Approved' : 'Declined'}`,
          detail:
            decision === 'approved'
              ? 'Customer authorized recommended treatment.'
              : 'Customer declined extra treatment; proceed with standard finish.',
          timestamp: ts,
        },
      ],
    });
    onToast(`Special care ${decision}`);
  };

  const completeFinalQc = (rec: GarmentRecord) => {
    const ts = nowTimestamp();
    const afterPhoto: VaultPhoto = {
      id: `ph-after-${Date.now()}`,
      url: '/images/hero-lifestyle.jpg',
      phase: 'after',
      caption: 'Final Quality Inspection photograph',
      timestamp: `Today, ${ts}`,
      immutableHash: `SHA256:${Math.random().toString(16).slice(2, 6).toUpperCase()}...3C1B`,
    };
    onUpdateRecord({
      ...rec,
      finalQcPassed: true,
      finalQcNotes: qcNotesInput.trim() || 'Passed final quality inspection.',
      stage: 'delivered_unconfirmed',
      processingLocation: 'Delivered • Awaiting Confirmation',
      afterPhotos: [...rec.afterPhotos, afterPhoto],
      timeline: [
        ...rec.timeline,
        {
          id: `tl-${Date.now()}`,
          actor: 'Partner',
          title: 'Final QC Passed & After-Photos Saved',
          detail: qcNotesInput.trim() || 'Passed final quality inspection.',
          timestamp: ts,
        },
      ],
    });
    onToast('Final QC recorded');
  };

  const confirmDelivery = (rec: GarmentRecord) => {
    const ts = nowTimestamp();
    onUpdateRecord({
      ...rec,
      customerConfirmedDelivery: true,
      stage: 'confirmed_ok',
      timeline: [
        ...rec.timeline,
        {
          id: `tl-${Date.now()}`,
          actor: 'Customer',
          title: 'Delivery Condition Confirmed',
          detail: 'Customer confirmed garment arrived in great condition.',
          timestamp: ts,
        },
      ],
    });
    onToast('Condition confirmed in Vault');
  };

  const submitDamageReport = (rec: GarmentRecord) => {
    if (!disputeDesc.trim()) return;
    const ts = nowTimestamp();
    const custPhoto: VaultPhoto = {
      id: `ph-dc-${Date.now()}`,
      url: disputePhotoUrl,
      phase: 'dispute_customer',
      caption: 'Customer damage report photograph',
      timestamp: `Today, ${ts}`,
      immutableHash: `SHA256:${Math.random().toString(16).slice(2, 6).toUpperCase()}...7A0E`,
    };
    onUpdateRecord({
      ...rec,
      stage: 'dispute_open',
      dispute: {
        id: `DSP-${Math.floor(410 + Math.random() * 500)}`,
        category: disputeCategory,
        description: disputeDesc.trim(),
        reportedAt: `Today, ${ts}`,
        customerPhotos: [custPhoto],
        penaltyHoldStatus: 'held_no_auto_penalty',
      },
      timeline: [
        ...rec.timeline,
        {
          id: `tl-${Date.now()}`,
          actor: 'Customer',
          title: `Damage Report Filed (${disputeCategory})`,
          detail: 'Partner notified. Zero automatic financial penalty applied pending review.',
          timestamp: ts,
        },
      ],
    });
    setShowReportForm(false);
    setDisputeDesc('');
    setDossierTab('dispute');
    onToast('Damage report filed — Partner notified');
  };

  const submitPartnerResponse = (rec: GarmentRecord) => {
    if (!rec.dispute || !partnerStmt.trim()) return;
    const ts = nowTimestamp();
    const pPhoto: VaultPhoto = {
      id: `ph-dp-${Date.now()}`,
      url: partnerPhotoUrl,
      phase: 'dispute_partner',
      caption: 'Partner counter-evidence / process log',
      timestamp: `Today, ${ts}`,
      immutableHash: `SHA256:${Math.random().toString(16).slice(2, 6).toUpperCase()}...2D8F`,
    };
    onUpdateRecord({
      ...rec,
      dispute: {
        ...rec.dispute,
        partnerResponse: {
          statement: partnerStmt.trim(),
          submittedAt: `Today, ${ts}`,
          evidencePhotos: [pPhoto],
        },
      },
      timeline: [
        ...rec.timeline,
        {
          id: `tl-${Date.now()}`,
          actor: 'Partner',
          title: 'Partner Response & Evidence Submitted',
          detail: partnerStmt.trim(),
          timestamp: ts,
        },
      ],
    });
    setPartnerStmt('');
    onToast('Partner evidence added to timeline');
  };

  const submitAdminResolution = (rec: GarmentRecord) => {
    if (!rec.dispute || !resReason.trim()) return;
    const ts = nowTimestamp();
    const amountNum = resType === 'no_penalty' ? 0 : Math.max(0, Number(resAmount) || 0);
    onUpdateRecord({
      ...rec,
      stage: 'dispute_resolved',
      dispute: {
        ...rec.dispute,
        penaltyHoldStatus: 'resolved',
        resolution: {
          type: resType,
          amountINR: amountNum,
          reason: resReason.trim(),
          decidedBy: 'RINSELY Neutral Care Panel',
          decidedAt: `Today, ${ts}`,
        },
      },
      timeline: [
        ...rec.timeline,
        {
          id: `tl-${Date.now()}`,
          actor: 'Admin',
          title: `Dispute Resolved (${RESOLUTION_OPTIONS.find((r) => r.id === resType)?.label})`,
          detail: `${amountNum > 0 ? formatINR(amountNum) + ' — ' : ''}${resReason.trim()}`,
          timestamp: ts,
        },
      ],
    });
    setResReason('');
    onToast('Dispute resolved & both parties notified');
  };

  const openDisputeCount = records.filter((r) => r.stage === 'dispute_open').length;
  const pendingApprovalCount = records.filter(
    (r) => r.stage === 'awaiting_customer_approval' || r.stage === 'special_care_needed'
  ).length;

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
        className="rns-sheet-modal rns-animate-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Prismatic Header */}
        <div
          className="rns-glass-strong"
          style={{
            padding: 'max(12px, env(safe-area-inset-top)) 16px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            borderBottom: '1px solid rgba(37,37,58,0.06)',
            zIndex: 10,
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            onClick={() => (selectedRecord ? setSelectedId(null) : onClose())}
            className="rns-btn rns-btn-soft rns-btn-icon"
            style={{ width: 36, height: 36 }}
            aria-label="Back"
          >
            <ChevronLeft size={18} />
          </button>

          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={16} color="#397BFF" />
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15 }}>
                CLOTHCARE VAULT
              </span>
            </div>
            <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
              {selectedRecord ? `${selectedRecord.id} • ${selectedRecord.orderId}` : 'Evidence-Based Garment Protection'}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="rns-btn rns-btn-primary"
            style={{ padding: '8px 12px', fontSize: 11.5 }}
          >
            <Plus size={14} /> Log Item
          </button>
        </div>

        {/* Perspective Switcher Bar (Customer / Partner / Admin) */}
        <div style={{ padding: '10px 16px 0' }}>
          <div
            className="rns-glass"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              padding: 4,
              borderRadius: 16,
            }}
          >
            {(
              [
                { id: 'customer', label: 'Customer' },
                { id: 'partner', label: 'Partner Shop' },
                { id: 'admin', label: 'Admin Review' },
              ] as const
            ).map((p) => {
              const active = perspective === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPerspective(p.id)}
                  style={{
                    border: 'none',
                    borderRadius: 12,
                    padding: '8px 4px',
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: active ? '#FFFFFF' : 'transparent',
                    color: active ? 'var(--ocean-blue)' : 'var(--ink-muted)',
                    boxShadow: active ? 'var(--shadow-soft)' : 'none',
                  }}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="rns-scroll-area" style={{ padding: '14px 16px max(40px, env(safe-area-inset-bottom))' }}>
          {!selectedRecord ? (
            <>
              {/* Vault Overview Bento */}
              <div
                className="rns-glass-prismatic"
                style={{
                  padding: 16,
                  borderRadius: 24,
                  marginBottom: 14,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span className="rns-type-label" style={{ color: 'var(--ocean-blue)', fontWeight: 600 }}>
                    Fairness &amp; Protection Shield
                  </span>
                  <StatusBadge variant="eco" label="No Auto-Penalties" />
                </div>
                <div className="rns-bento-2" style={{ gap: 10 }}>
                  <div className="rns-card" style={{ padding: 11 }}>
                    <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>Protected Garments</div>
                    <div style={{ fontSize: 20, fontWeight: 800, marginTop: 2 }}>{records.length}</div>
                  </div>
                  <div className="rns-card" style={{ padding: 11 }}>
                    <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>Action Needed</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: '#D67A18', marginTop: 2 }}>
                      {pendingApprovalCount + openDisputeCount}
                    </div>
                  </div>
                </div>
                <p style={{ fontSize: 11.5, color: 'var(--ink-secondary)', marginTop: 10, lineHeight: 1.45 }}>
                  Every garment is photographed before &amp; after service with immutable timestamps. Complaints undergo neutral review before any financial adjustment.
                </p>
              </div>

              {/* Garment Records List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                {records.map((rec) => {
                  const meta = STAGE_META[rec.stage];
                  return (
                    <div
                      key={rec.id}
                      onClick={() => {
                        setSelectedId(rec.id);
                        setDossierTab(rec.dispute ? 'dispute' : 'before');
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(rec.id);
                        }
                      }}
                      className="rns-card"
                      style={{
                        padding: 13,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        cursor: 'pointer',
                      }}
                    >
                      <img
                        src={rec.beforePhotos[0]?.url ?? '/images/hero-fabric.jpg'}
                        alt={rec.garmentName}
                        style={{ width: 62, height: 62, borderRadius: 16, objectFit: 'cover', flexShrink: 0 }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--ink-graphite)' }}>
                            {rec.garmentName}
                          </span>
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                          {rec.id} • {rec.shopName}
                        </div>
                        <div style={{ marginTop: 7, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span
                            className="rns-pill"
                            style={{ background: meta.bg, color: meta.color, fontSize: 10.5 }}
                          >
                            {meta.label}
                          </span>
                          {rec.beforePhotos.length > 0 && (
                            <span style={{ fontSize: 10.5, color: 'var(--ink-muted)', fontWeight: 600 }}>
                              {rec.beforePhotos.length} Before • {rec.afterPhotos.length} After
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            /* GARMENT DOSSIER VIEW */
            <div className="rns-animate-in">
              <div className="rns-glass-prismatic" style={{ padding: 15, borderRadius: 24, marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--ocean-blue)' }}>
                      {selectedRecord.orderId} • {selectedRecord.shopName}
                    </div>
                    <h2 style={{ fontSize: 19, fontWeight: 800, marginTop: 2 }}>{selectedRecord.garmentName}</h2>
                    <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>
                      {selectedRecord.fabricType} • {selectedRecord.color}
                    </div>
                  </div>
                  <span
                    className="rns-pill"
                    style={{
                      background: STAGE_META[selectedRecord.stage].bg,
                      color: STAGE_META[selectedRecord.stage].color,
                    }}
                  >
                    {STAGE_META[selectedRecord.stage].label}
                  </span>
                </div>
              </div>

              {/* 4-Phase Navigation Tabs */}
              <div
                className="rns-glass"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  padding: 4,
                  borderRadius: 16,
                  marginBottom: 14,
                }}
              >
                {(
                  [
                    { id: 'before', label: 'Before' },
                    { id: 'during', label: 'During' },
                    { id: 'after', label: 'After' },
                    { id: 'dispute', label: selectedRecord.dispute ? 'Dispute!' : 'Timeline' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDossierTab(t.id)}
                    style={{
                      border: 'none',
                      borderRadius: 12,
                      padding: '8px 4px',
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      background: dossierTab === t.id ? '#FFFFFF' : 'transparent',
                      color:
                        dossierTab === t.id
                          ? 'var(--ocean-blue)'
                          : t.id === 'dispute' && selectedRecord.dispute
                            ? '#B5223D'
                            : 'var(--ink-muted)',
                      boxShadow: dossierTab === t.id ? 'var(--shadow-soft)' : 'none',
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* PHASE 1: BEFORE SERVICE */}
              {dossierTab === 'before' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="rns-card" style={{ padding: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <span style={{ fontSize: 13.5, fontWeight: 700 }}>Preserved Intake Photos</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--success-mint)', fontWeight: 700 }}>
                        <Lock size={12} /> Immutable Record
                      </span>
                    </div>
                    {selectedRecord.beforePhotos.map((ph) => (
                      <div key={ph.id} className="rns-media-clip" style={{ borderRadius: 16, border: '1px solid rgba(37,37,58,0.08)' }}>
                        <img src={ph.url} alt={ph.caption} style={{ width: '100%', height: 200, objectFit: 'cover', display: 'block' }} />
                        <div style={{ padding: '9px 12px', background: 'var(--bg-pearl)', fontSize: 11.5 }}>
                          <div style={{ fontWeight: 700 }}>{ph.caption}</div>
                          <div style={{ color: 'var(--ink-muted)', marginTop: 2 }}>
                            {ph.timestamp} • {ph.immutableHash}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rns-card" style={{ padding: 14 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 8 }}>Pre-Existing Condition &amp; Care</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                      {selectedRecord.existingIssues.length === 0 ? (
                        <span className="rns-pill" style={{ background: 'var(--success-soft)', color: '#127A54' }}>
                          Clean Intake • No Pre-Existing Damage
                        </span>
                      ) : (
                        selectedRecord.existingIssues.map((tag) => (
                          <span
                            key={tag}
                            className="rns-pill"
                            style={{ background: 'rgba(255,206,170,0.45)', color: '#9A4D08' }}
                          >
                            {PRE_EXISTING_TAGS.find((t) => t.id === tag)?.label ?? tag}
                          </span>
                        ))
                      )}
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
                      <strong>Inspection Notes:</strong> {selectedRecord.existingIssueNotes}
                    </p>
                    <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.45, marginTop: 8 }}>
                      <strong>Care Instructions:</strong> {selectedRecord.careInstructions}
                    </p>
                  </div>

                  {!selectedRecord.customerApprovedPreWash ? (
                    perspective === 'customer' ? (
                      <button
                        type="button"
                        className="rns-btn rns-btn-primary"
                        onClick={() => approvePreWash(selectedRecord)}
                      >
                        <CheckCircle2 size={16} /> Approve Inspection &amp; Start Care
                      </button>
                    ) : (
                      <div className="rns-glass" style={{ padding: 12, borderRadius: 16, fontSize: 12, textAlign: 'center', color: 'var(--ink-secondary)' }}>
                        Awaiting Customer Approval (switch to Customer view above to approve)
                      </div>
                    )
                  ) : (
                    <div
                      className="rns-card"
                      style={{
                        padding: 12,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        background: 'rgba(169,235,211,0.28)',
                        color: '#127A54',
                        fontSize: 12.5,
                        fontWeight: 700,
                      }}
                    >
                      <CheckCircle2 size={16} />
                      Approved by Customer ({selectedRecord.customerApprovedAt})
                    </div>
                  )}
                </div>
              )}

              {/* PHASE 2: DURING SERVICE */}
              {dossierTab === 'during' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="rns-card" style={{ padding: 14 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-muted)' }}>CURRENT STATION</div>
                    <div style={{ fontSize: 15.5, fontWeight: 800, marginTop: 4 }}>{selectedRecord.processingLocation}</div>
                  </div>

                  {selectedRecord.newlyIdentifiedIssue && (
                    <div
                      className="rns-glass-prismatic"
                      style={{
                        padding: 14,
                        borderRadius: 20,
                        border: '1.5px solid rgba(22,184,166,0.38)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 800, color: '#125BCE' }}>
                        <AlertTriangle size={15} /> Special Care Alert
                      </div>
                      <p style={{ fontSize: 12.5, color: 'var(--ink-graphite)', marginTop: 6, lineHeight: 1.45 }}>
                        {selectedRecord.newlyIdentifiedIssue}
                      </p>

                      {selectedRecord.specialCareApprovalStatus === 'pending' && perspective === 'customer' && (
                        <div className="rns-bento-2" style={{ marginTop: 12 }}>
                          <button
                            type="button"
                            className="rns-btn rns-btn-primary"
                            style={{ padding: '10px 12px', fontSize: 12 }}
                            onClick={() => respondSpecialCare(selectedRecord, 'approved')}
                          >
                            Approve Care
                          </button>
                          <button
                            type="button"
                            className="rns-btn rns-btn-soft"
                            style={{ padding: '10px 12px', fontSize: 12 }}
                            onClick={() => respondSpecialCare(selectedRecord, 'declined')}
                          >
                            Decline
                          </button>
                        </div>
                      )}

                      {selectedRecord.specialCareApprovalStatus !== 'pending' && (
                        <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: 'var(--success-mint)' }}>
                          Status: {selectedRecord.specialCareApprovalStatus?.toUpperCase()}
                        </div>
                      )}
                    </div>
                  )}

                  {perspective === 'partner' && (
                    <div className="rns-card" style={{ padding: 14 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 8 }}>
                        Log Newly Identified Issue (Partner)
                      </div>
                      <textarea
                        className="rns-input"
                        rows={2}
                        value={duringIssueInput}
                        onChange={(e) => setDuringIssueInput(e.target.value)}
                        placeholder="Describe fragile seam, dye bleed risk, or special care needed…"
                        style={{ resize: 'none', marginBottom: 10 }}
                      />
                      <button
                        type="button"
                        className="rns-btn rns-btn-primary"
                        style={{ width: '100%', padding: '11px 16px', fontSize: 12.5 }}
                        onClick={() => flagDuringIssue(selectedRecord)}
                      >
                        Notify Customer for Approval
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* PHASE 3: AFTER SERVICE & BEFORE/AFTER */}
              {dossierTab === 'after' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="rns-card" style={{ padding: 14 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 10 }}>
                      Before &amp; After Visual Record
                    </div>
                    <div className="rns-bento-2">
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink-muted)', marginBottom: 4 }}>
                          BEFORE
                        </div>
                        <img
                          src={selectedRecord.beforePhotos[0]?.url ?? '/images/hero-fabric.jpg'}
                          alt="Before"
                          style={{ width: '100%', height: 120, borderRadius: 14, objectFit: 'cover' }}
                        />
                      </div>
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--ocean-blue)', marginBottom: 4 }}>
                          AFTER (FINAL QC)
                        </div>
                        {selectedRecord.afterPhotos[0] ? (
                          <img
                            src={selectedRecord.afterPhotos[0].url}
                            alt="After"
                            style={{ width: '100%', height: 120, borderRadius: 14, objectFit: 'cover' }}
                          />
                        ) : (
                          <div
                            style={{
                              height: 120,
                              borderRadius: 14,
                              background: 'var(--bg-pearl)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: 11.5,
                              color: 'var(--ink-muted)',
                              textAlign: 'center',
                              padding: 8,
                            }}
                          >
                            Awaiting Final QC
                          </div>
                        )}
                      </div>
                    </div>

                    {selectedRecord.finalQcNotes && (
                      <p style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 10 }}>
                        <strong>QC Notes:</strong> {selectedRecord.finalQcNotes}
                      </p>
                    )}
                  </div>

                  {perspective === 'partner' && !selectedRecord.finalQcPassed && (
                    <div className="rns-card" style={{ padding: 14 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 8 }}>
                        Complete Final Quality Inspection
                      </div>
                      <input
                        className="rns-input"
                        value={qcNotesInput}
                        onChange={(e) => setQcNotesInput(e.target.value)}
                        style={{ marginBottom: 10 }}
                      />
                      <button
                        type="button"
                        className="rns-btn rns-btn-primary"
                        style={{ width: '100%' }}
                        onClick={() => completeFinalQc(selectedRecord)}
                      >
                        <Camera size={15} /> Capture Final QC &amp; Mark Ready
                      </button>
                    </div>
                  )}

                  {perspective === 'customer' &&
                    selectedRecord.finalQcPassed &&
                    !selectedRecord.customerConfirmedDelivery &&
                    !selectedRecord.dispute && (
                      <div className="rns-bento-2">
                        <button
                          type="button"
                          className="rns-btn rns-btn-primary"
                          style={{ padding: '12px 10px', fontSize: 12.5 }}
                          onClick={() => confirmDelivery(selectedRecord)}
                        >
                          <CheckCircle2 size={15} /> Confirm Condition
                        </button>
                        <button
                          type="button"
                          className="rns-btn rns-btn-glass"
                          style={{ padding: '12px 10px', fontSize: 12.5, color: '#B5223D' }}
                          onClick={() => {
                            setShowReportForm(true);
                            setDossierTab('dispute');
                          }}
                        >
                          <ShieldAlert size={15} /> Report Damage
                        </button>
                      </div>
                    )}
                </div>
              )}

              {/* PHASE 4: DISPUTE, EVIDENCE, RESOLUTION & AUDITABLE TIMELINE */}
              {dossierTab === 'dispute' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {/* Fairness & Evidence Notice */}
                  <div
                    className="rns-glass-prismatic"
                    style={{
                      padding: 13,
                      borderRadius: 18,
                      display: 'flex',
                      gap: 10,
                      alignItems: 'flex-start',
                    }}
                  >
                    <Scale size={18} color="#397BFF" style={{ flexShrink: 0, marginTop: 2 }} />
                    <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
                      <strong>Evidence-Based Fairness:</strong> Photographs support an investigation by documenting visible condition at capture, but cannot always prove when or how damage occurred. No automatic financial penalties are applied before review.
                    </div>
                  </div>

                  {/* Report Damage Form (Customer) */}
                  {!selectedRecord.dispute && perspective === 'customer' && (
                    <div className="rns-card" style={{ padding: 14 }}>
                      {!showReportForm ? (
                        <button
                          type="button"
                          className="rns-btn rns-btn-glass"
                          style={{ width: '100%', color: '#B5223D' }}
                          onClick={() => setShowReportForm(true)}
                        >
                          <ShieldAlert size={16} /> Report Damage on This Garment
                        </button>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                          <div style={{ fontSize: 14, fontWeight: 700 }}>File Evidence-Based Complaint</div>
                          <select
                            className="rns-input"
                            value={disputeCategory}
                            onChange={(e) => setDisputeCategory(e.target.value as DisputeCategory)}
                          >
                            {DISPUTE_CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                          <textarea
                            className="rns-input"
                            rows={3}
                            value={disputeDesc}
                            onChange={(e) => setDisputeDesc(e.target.value)}
                            placeholder="Describe the issue clearly…"
                            style={{ resize: 'none' }}
                          />
                          <label className="rns-btn rns-btn-soft" style={{ fontSize: 12 }}>
                            <Upload size={14} /> Attach Photo Evidence
                            <input
                              type="file"
                              accept="image/*"
                              hidden
                              onChange={(e) => handlePhotoFile(e, setDisputePhotoUrl)}
                            />
                          </label>
                          <button
                            type="button"
                            className="rns-btn rns-btn-primary"
                            onClick={() => submitDamageReport(selectedRecord)}
                          >
                            Submit Complaint &amp; Notify Partner
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Active Dispute Card */}
                  {selectedRecord.dispute && (
                    <div className="rns-card" style={{ padding: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <span style={{ fontSize: 14.5, fontWeight: 800 }}>
                          Dispute {selectedRecord.dispute.id} • {selectedRecord.dispute.category}
                        </span>
                        <StatusBadge
                          variant={selectedRecord.dispute.resolution ? 'completed' : 'demo'}
                          label={selectedRecord.dispute.resolution ? 'Resolved' : 'Penalty Held: ₹0'}
                        />
                      </div>
                      <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
                        <strong>Customer Statement:</strong> {selectedRecord.dispute.description}
                      </p>

                      {selectedRecord.dispute.partnerResponse && (
                        <div
                          style={{
                            marginTop: 10,
                            padding: 11,
                            borderRadius: 14,
                            background: 'var(--bg-pearl)',
                            fontSize: 12.5,
                            color: 'var(--ink-secondary)',
                          }}
                        >
                          <strong>Partner Response ({selectedRecord.dispute.partnerResponse.submittedAt}):</strong>
                          <p style={{ marginTop: 4 }}>{selectedRecord.dispute.partnerResponse.statement}</p>
                        </div>
                      )}

                      {/* Partner Response Form */}
                      {perspective === 'partner' && !selectedRecord.dispute.partnerResponse && (
                        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <textarea
                            className="rns-input"
                            rows={3}
                            value={partnerStmt}
                            onChange={(e) => setPartnerStmt(e.target.value)}
                            placeholder="Submit shop response, wash logs & care context…"
                            style={{ resize: 'none' }}
                          />
                          <label className="rns-btn rns-btn-soft" style={{ fontSize: 12 }}>
                            <Upload size={14} /> Attach Shop Evidence Photo
                            <input
                              type="file"
                              accept="image/*"
                              hidden
                              onChange={(e) => handlePhotoFile(e, setPartnerPhotoUrl)}
                            />
                          </label>
                          <button
                            type="button"
                            className="rns-btn rns-btn-primary"
                            onClick={() => submitPartnerResponse(selectedRecord)}
                          >
                            Submit Partner Evidence
                          </button>
                        </div>
                      )}

                      {/* Admin Dispute Review & Resolution */}
                      {perspective === 'admin' && !selectedRecord.dispute.resolution && (
                        <div
                          style={{
                            marginTop: 14,
                            paddingTop: 12,
                            borderTop: '1px solid rgba(37,37,58,0.08)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 9,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.5, fontWeight: 800 }}>
                            <Gavel size={15} color="#397BFF" /> Admin Resolution Decision
                          </div>
                          <select
                            className="rns-input"
                            value={resType}
                            onChange={(e) => setResType(e.target.value as ResolutionType)}
                          >
                            {RESOLUTION_OPTIONS.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          {resType !== 'no_penalty' && (
                            <input
                              className="rns-input"
                              type="number"
                              value={resAmount}
                              onChange={(e) => setResAmount(e.target.value)}
                              placeholder="Compensation amount in ₹"
                            />
                          )}
                          <textarea
                            className="rns-input"
                            rows={2}
                            value={resReason}
                            onChange={(e) => setResReason(e.target.value)}
                            placeholder="Clear evidence-based reason for both parties…"
                            style={{ resize: 'none' }}
                          />
                          <button
                            type="button"
                            className="rns-btn rns-btn-primary"
                            onClick={() => submitAdminResolution(selectedRecord)}
                          >
                            Finalize Fair Resolution
                          </button>
                        </div>
                      )}

                      {selectedRecord.dispute.resolution && (
                        <div
                          style={{
                            marginTop: 12,
                            padding: 12,
                            borderRadius: 16,
                            background: 'rgba(169,235,211,0.35)',
                            color: '#127A54',
                            fontSize: 12.5,
                          }}
                        >
                          <div style={{ fontWeight: 800 }}>
                            Resolution:{' '}
                            {RESOLUTION_OPTIONS.find((r) => r.id === selectedRecord.dispute?.resolution?.type)?.label}{' '}
                            {selectedRecord.dispute.resolution.amountINR > 0
                              ? `(${formatINR(selectedRecord.dispute.resolution.amountINR)})`
                              : ''}
                          </div>
                          <div style={{ marginTop: 4 }}>{selectedRecord.dispute.resolution.reason}</div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Auditable Chronological Timeline */}
                  <div className="rns-card" style={{ padding: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.5, fontWeight: 700, marginBottom: 10 }}>
                      <Clock size={15} color="#397BFF" /> Auditable Timeline
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {selectedRecord.timeline.map((ev) => (
                        <div
                          key={ev.id}
                          style={{
                            paddingLeft: 12,
                            borderLeft: '2px solid rgba(57,123,255,0.35)',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--ink-muted)' }}>
                            <strong style={{ color: 'var(--ocean-blue)' }}>{ev.actor}</strong>
                            <span>{ev.timestamp}</span>
                          </div>
                          <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>{ev.title}</div>
                          <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>{ev.detail}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Create New Garment Record Bottom Sheet */}
        <BottomSheet
          open={showNewModal}
          onClose={() => setShowNewModal(false)}
          title="Log Garment in Vault"
          subtitle="Capture original condition & care instructions"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              className="rns-input"
              placeholder="Garment name (e.g., Linen Summer Jacket)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <div className="rns-bento-2">
              <input
                className="rns-input"
                placeholder="Fabric (e.g., 100% Linen)"
                value={newFabric}
                onChange={(e) => setNewFabric(e.target.value)}
              />
              <input
                className="rns-input"
                placeholder="Color (e.g., Sand)"
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
              />
            </div>

            <div>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Existing Conditions</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {PRE_EXISTING_TAGS.map((tag) => {
                  const active = newTags.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() =>
                        setNewTags((prev) =>
                          prev.includes(tag.id) ? prev.filter((t) => t !== tag.id) : [...prev, tag.id]
                        )
                      }
                      style={{
                        border: '1px solid rgba(37,37,58,0.1)',
                        borderRadius: 99,
                        padding: '6px 11px',
                        fontSize: 11.5,
                        fontWeight: 600,
                        cursor: 'pointer',
                        background: active ? 'var(--ocean-blue)' : '#FFFFFF',
                        color: active ? '#FFFFFF' : 'var(--ink-secondary)',
                      }}
                    >
                      {tag.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <textarea
              className="rns-input"
              rows={2}
              placeholder="Existing stains, tears, fading notes…"
              value={newIssueNotes}
              onChange={(e) => setNewIssueNotes(e.target.value)}
              style={{ resize: 'none' }}
            />
            <input
              className="rns-input"
              placeholder="Garment-specific care instructions"
              value={newCare}
              onChange={(e) => setNewCare(e.target.value)}
            />

            <label className="rns-btn rns-btn-soft" style={{ fontSize: 12.5 }}>
              <Camera size={15} /> Upload Original Condition Photo
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => handlePhotoFile(e, setNewPhotoUrl)}
              />
            </label>

            <button
              type="button"
              className="rns-btn rns-btn-primary"
              style={{ marginTop: 4 }}
              onClick={handleCreateGarment}
            >
              <FileCheck2 size={16} /> Save &amp; Send for Approval
            </button>
          </div>
        </BottomSheet>
      </div>
    </div>
    </OverlayPortal>
  );
};
