import type { PromoOffer } from '../types/rinsely';

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeMobile(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function validateIndianMobile(input: string): { valid: boolean; normalized: string; error?: string } {
  const normalized = normalizeMobile(input);
  if (!/^[6-9]\d{9}$/.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: 'Enter a valid 10-digit Indian mobile number.',
    };
  }
  return { valid: true, normalized };
}

export function formatMobileDisplay(normalized: string): string {
  if (normalized.length !== 10) return normalized;
  return `+91 ${normalized.slice(0, 5)} ${normalized.slice(5)}`;
}

export function validateEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function validateGSTIN(gstin: string): { valid: boolean; normalized: string; error?: string } {
  const normalized = gstin.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, normalized, error: 'GSTIN is required for GST-registered shops.' };
  }
  if (normalized.length !== 15) {
    return { valid: false, normalized, error: 'GSTIN must be exactly 15 characters.' };
  }
  if (!GSTIN_REGEX.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: 'Invalid GSTIN format (e.g. 29ABCDE1234F1Z5).',
    };
  }
  return { valid: true, normalized };
}

export function generateSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback for non-secure contexts only
  let acc = 2166136261;
  for (let i = 0; i < data.length; i += 1) {
    acc ^= data[i];
    acc = Math.imul(acc, 16777619);
  }
  return `fnv-${(acc >>> 0).toString(16)}`;
}

export async function verifyPassword(
  password: string,
  salt: string,
  expectedHash: string
): Promise<boolean> {
  const computed = await hashPassword(password, salt);
  return computed === expectedHash;
}

export function generateOtp(): string {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(1000 + (arr[0] % 9000));
}

function toLocalIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isOfferCurrentlyValid(offer: PromoOffer, now = new Date()): boolean {
  if (!offer.active) return false;
  const todayStr = toLocalIsoDate(now);
  if (offer.validFrom && todayStr < offer.validFrom) return false;
  if (offer.validUntil && todayStr > offer.validUntil) return false;
  return true;
}

export function getOfferDaysRemaining(validUntil: string, now = new Date()): number {
  if (!validUntil) return 999;
  const [y, m, d] = validUntil.split('-').map(Number);
  if (!y || !m || !d) return 999;
  const end = new Date(y, m - 1, d, 23, 59, 59);
  const diffMs = end.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function formatOfferDate(isoDate: string): string {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export interface OfferEligibilityResult {
  eligible: boolean;
  statusLabel: string;
  reason?: string;
  daysRemaining: number;
  isExpiringSoon: boolean;
}

export function evaluateOfferEligibility(
  offer: PromoOffer,
  options: { subtotal?: number; redeemedCodes?: string[]; now?: Date } = {}
): OfferEligibilityResult {
  const now = options.now ?? new Date();
  const todayStr = toLocalIsoDate(now);
  const daysRemaining = getOfferDaysRemaining(offer.validUntil, now);
  const isExpiringSoon = daysRemaining >= 0 && daysRemaining <= 21;

  if (!offer.active) {
    return {
      eligible: false,
      statusLabel: 'Unavailable',
      reason: 'This offer is currently paused.',
      daysRemaining,
      isExpiringSoon: false,
    };
  }
  if (offer.validFrom && todayStr < offer.validFrom) {
    return {
      eligible: false,
      statusLabel: 'Upcoming',
      reason: `Starts on ${formatOfferDate(offer.validFrom)}.`,
      daysRemaining,
      isExpiringSoon: false,
    };
  }
  if (offer.validUntil && todayStr > offer.validUntil) {
    return {
      eligible: false,
      statusLabel: 'Expired',
      reason: `Expired on ${formatOfferDate(offer.validUntil)}.`,
      daysRemaining,
      isExpiringSoon: false,
    };
  }
  if (offer.firstOrderOnly && options.redeemedCodes?.includes(offer.code)) {
    return {
      eligible: false,
      statusLabel: 'Already Redeemed',
      reason: 'First-order code has already been used on your account.',
      daysRemaining,
      isExpiringSoon,
    };
  }
  if (typeof options.subtotal === 'number' && options.subtotal < offer.minOrderValue) {
    const gap = offer.minOrderValue - options.subtotal;
    return {
      eligible: false,
      statusLabel: `Add ₹${gap} more`,
      reason: `Minimum order of ₹${offer.minOrderValue} required to unlock ${offer.code}.`,
      daysRemaining,
      isExpiringSoon,
    };
  }

  return {
    eligible: true,
    statusLabel: offer.isExclusive
      ? 'RINSELY Exclusive Eligible'
      : offer.firstOrderOnly
        ? 'Eligible • First Order'
        : 'Eligible Now',
    daysRemaining,
    isExpiringSoon,
  };
}

export function computeOfferDiscount(offer: PromoOffer, subtotal: number): number {
  if (!isOfferCurrentlyValid(offer)) return 0;
  if (subtotal < offer.minOrderValue) return 0;
  if (offer.discountType === 'flat') {
    return Math.min(subtotal, offer.discountValue);
  }
  if (offer.discountType === 'percent') {
    const raw = Math.round((subtotal * offer.discountValue) / 100);
    return offer.maxDiscount ? Math.min(raw, offer.maxDiscount) : raw;
  }
  return 0;
}
