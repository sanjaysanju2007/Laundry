export type AppRole = 'customer' | 'partner';

export type OnboardingStep = 'welcome' | 'auth' | 'partner-auth' | 'ready';

export type CustomerTab = 'home' | 'explore' | 'orders' | 'favorites' | 'profile' | 'offers';
export type PartnerTab = 'overview' | 'orders' | 'services' | 'earnings' | 'profile';

export type ServiceCategoryId =
  | 'wash-fold'
  | 'wash-iron'
  | 'dry-clean'
  | 'premium-iron'
  | 'shoe-care'
  | 'home-textiles';

export interface ServiceCategory {
  id: ServiceCategoryId;
  name: string;
  shortDesc: string;
  startingPrice: number;
  unit: string;
  turnaround: string;
  accentGradient: string;
  image: string;
  iconName: string;
  badge?: string;
}

export interface ShopPriceItem {
  id: string;
  categoryId: ServiceCategoryId;
  name: string;
  unit: string;
  price: number;
  popular?: boolean;
  description?: string;
}

export interface ShopReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  serviceTag: string;
}

export interface LaundryShop {
  id: string;
  name: string;
  tagline: string;
  image: string;
  gallery: string[];
  distanceKm: number;
  rating: number;
  reviewCount: number;
  turnaround: string;
  startingPrice: number;
  verified: boolean;
  pickupAvailable: boolean;
  deliveryAvailable: boolean;
  expressAvailable: boolean;
  openHours: string;
  address: string;
  services: ServiceCategoryId[];
  priceList: ShopPriceItem[];
  reviews: ShopReview[];
  mapPos: { x: number; y: number };
  ecoCertified?: boolean;
}

export type OrderStageIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export const ORDER_STAGES = [
  { key: 'placed', label: 'Booking confirmed', shortLabel: 'Confirmed', detail: 'We received your pickup request.' },
  { key: 'accepted', label: 'Shop accepted', shortLabel: 'Accepted', detail: 'Your atelier confirmed your slot.' },
  { key: 'pickup_scheduled', label: 'Pickup scheduled', shortLabel: 'Scheduled', detail: 'A rider is assigned for doorstep pickup.' },
  { key: 'collected', label: 'Collected', shortLabel: 'Collected', detail: 'Your garments are tagged and on their way.' },
  { key: 'washing', label: 'Washing', shortLabel: 'Washing', detail: 'Your clothes are getting fresh.' },
  { key: 'drying', label: 'Drying', shortLabel: 'Drying', detail: 'Low-heat fabric-safe conditioning.' },
  { key: 'ironing_folding', label: 'Ironing', shortLabel: 'Ironing', detail: 'Steam-pressed and neatly folded.' },
  { key: 'quality_check', label: 'Quality checked', shortLabel: 'Checked', detail: 'Passed daylight stain and finish check.' },
  { key: 'out_for_delivery', label: 'Out for delivery', shortLabel: 'On the way', detail: 'Arriving shortly at your doorstep.' },
  { key: 'delivered', label: 'Delivered', shortLabel: 'Delivered', detail: 'Freshly delivered. Enjoy your day.' },
] as const;

export type PaymentMethodType = 'upi' | 'card' | 'cod';

export interface OrderLineItem {
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
}

export interface LaundryOrder {
  id: string;
  shopId: string;
  shopName: string;
  shopImage: string;
  customerName: string;
  customerPhone: string;
  serviceCategory: ServiceCategoryId;
  serviceLabel: string;
  items: OrderLineItem[];
  specialInstructions: string;
  pickupAddress: string;
  pickupDate: string;
  pickupSlot: string;
  deliverySpeed: 'standard' | 'express';
  subtotal: number;
  pickupFee: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethodType;
  paymentStatus: 'paid' | 'pending_cod';
  status: 'active' | 'completed' | 'cancelled';
  stageIndex: OrderStageIndex;
  estimatedCompletion: string;
  createdAt: string;
  rider?: {
    name: string;
    phone: string;
    vehicle: string;
    rating: number;
  };
}

export interface SavedAddress {
  id: string;
  label: string;
  address: string;
  landmark: string;
  isDefault: boolean;
}

export interface PartnerServiceConfig {
  id: ServiceCategoryId;
  name: string;
  enabled: boolean;
  pricePerUnit: number;
  unit: string;
  turnaroundHours: number;
}

/* ClothCare Vault — Garment Protection & Dispute Management */

export type VaultPerspective = 'customer' | 'partner' | 'admin';

export type PreExistingTag = 'stain' | 'tear' | 'fading' | 'loose-button' | 'delicate-trim';

export type GarmentVaultStage =
  | 'awaiting_customer_approval'
  | 'in_processing'
  | 'special_care_needed'
  | 'final_qc_pending'
  | 'delivered_unconfirmed'
  | 'confirmed_ok'
  | 'dispute_open'
  | 'dispute_resolved';

export type DisputeCategory =
  | 'Color Bleed / Fading'
  | 'Fabric Tear / Snag'
  | 'Shrinkage'
  | 'Residual Stain'
  | 'Button / Hardware'
  | 'Other';

export type ResolutionType =
  | 'service_refund'
  | 'repair_reimbursement'
  | 'replacement'
  | 'mutual_compensation'
  | 'no_penalty';

export interface VaultPhoto {
  id: string;
  url: string;
  phase: 'before' | 'during' | 'after' | 'dispute_customer' | 'dispute_partner';
  caption: string;
  timestamp: string;
  immutableHash: string;
}

export interface VaultTimelineEvent {
  id: string;
  actor: 'Customer' | 'Partner' | 'System' | 'Admin';
  title: string;
  detail: string;
  timestamp: string;
}

export interface DamageDispute {
  id: string;
  category: DisputeCategory;
  description: string;
  reportedAt: string;
  customerPhotos: VaultPhoto[];
  partnerResponse?: {
    statement: string;
    submittedAt: string;
    evidencePhotos: VaultPhoto[];
  };
  penaltyHoldStatus: 'held_no_auto_penalty' | 'resolved';
  resolution?: {
    type: ResolutionType;
    amountINR: number;
    reason: string;
    decidedBy: string;
    decidedAt: string;
  };
}

export interface GarmentRecord {
  id: string;
  orderId: string;
  garmentName: string;
  fabricType: string;
  color: string;
  shopName: string;
  customerName: string;
  stage: GarmentVaultStage;
  existingIssues: PreExistingTag[];
  existingIssueNotes: string;
  careInstructions: string;
  customerApprovedPreWash: boolean;
  customerApprovedAt?: string;
  processingLocation: string;
  newlyIdentifiedIssue?: string;
  specialCareApprovalStatus?: 'pending' | 'approved' | 'declined';
  finalQcPassed: boolean;
  finalQcNotes?: string;
  customerConfirmedDelivery: boolean;
  beforePhotos: VaultPhoto[];
  afterPhotos: VaultPhoto[];
  dispute?: DamageDispute;
  timeline: VaultTimelineEvent[];
}

/* Shop Partner Registration & Verification */

export type GstStatus = 'registered' | 'unregistered';

export type PartnerVerificationStatus = 'pending' | 'approved' | 'rejected';

export interface PartnerAccount {
  id: string;
  shopName: string;
  ownerName: string;
  mobile: string;
  email: string;
  address: string;
  gstStatus: GstStatus;
  gstin?: string;
  mobileVerified: boolean;
  verificationStatus: PartnerVerificationStatus;
  rejectionReason?: string;
  passwordHash: string;
  passwordSalt: string;
  submittedAt: string;
  reviewedAt?: string;
}

/* Promotional Offers */

export type OfferActionType = 'book-promo' | 'scheduled-pickup' | 'category' | 'explore-deals';

export type OfferFilterCategory =
  | 'all'
  | 'wash-fold'
  | 'dry-clean'
  | 'ironing'
  | 'home-textiles'
  | 'delivery';

export type OfferAudience = 'all' | 'first-order' | 'exclusive' | 'limited-time';

export interface PromoOffer {
  id: string;
  badge: string;
  headline: string;
  subheadline: string;
  discountLabel: string;
  code: string;
  discountType: 'percent' | 'flat' | 'perk';
  discountValue: number;
  minOrderValue: number;
  maxDiscount?: number;
  image: string;
  accentTheme: 'ocean' | 'teal' | 'coral' | 'cobalt';
  actionType: OfferActionType;
  targetCategory?: ServiceCategoryId;
  offerCategory?: Exclude<OfferFilterCategory, 'all'>;
  audience?: OfferAudience;
  isLimitedTime?: boolean;
  isExclusive?: boolean;
  firstOrderOnly?: boolean;
  freePickupPerk?: boolean;
  ctaLabel?: string;
  terms?: string[];
  validFrom: string; // ISO date YYYY-MM-DD
  validUntil: string; // ISO date YYYY-MM-DD
  active: boolean;
}

