import type { OfferFilterCategory, PromoOffer } from '../../types/rinsely';

export interface OfferThemeTokens {
  gradient: string;
  badgeBg: string;
  badgeText: string;
  accentHex: string;
  chipBorder: string;
  glow: string;
}

export const OFFER_THEME_MAP: Record<PromoOffer['accentTheme'], OfferThemeTokens> = {
  ocean: {
    gradient: 'linear-gradient(135deg, #125BCE 0%, #2878F0 100%)',
    badgeBg: '#C8F36B',
    badgeText: '#172D3B',
    accentHex: '#2878F0',
    chipBorder: 'rgba(200, 243, 107, 0.55)',
    glow: 'rgba(18, 91, 206, 0.28)',
  },
  teal: {
    gradient: 'linear-gradient(135deg, #16B8A6 0%, #125BCE 100%)',
    badgeBg: '#71DFD0',
    badgeText: '#172D3B',
    accentHex: '#16B8A6',
    chipBorder: 'rgba(113, 223, 208, 0.55)',
    glow: 'rgba(22, 184, 166, 0.26)',
  },
  coral: {
    gradient: 'linear-gradient(135deg, #FF987D 0%, #E06B4E 100%)',
    badgeBg: '#FF987D',
    badgeText: '#172D3B',
    accentHex: '#FF987D',
    chipBorder: 'rgba(255, 152, 125, 0.55)',
    glow: 'rgba(255, 152, 125, 0.28)',
  },
  cobalt: {
    gradient: 'linear-gradient(135deg, #2878F0 0%, #16B8A6 100%)',
    badgeBg: '#F5F8F7',
    badgeText: '#125BCE',
    accentHex: '#125BCE',
    chipBorder: 'rgba(113, 223, 208, 0.55)',
    glow: 'rgba(40, 120, 240, 0.25)',
  },
};

export const OFFER_FILTER_TABS: { id: OfferFilterCategory; label: string }[] = [
  { id: 'all', label: 'All Offers' },
  { id: 'wash-fold', label: 'Wash & Fold' },
  { id: 'dry-clean', label: 'Dry Cleaning' },
  { id: 'ironing', label: 'Ironing' },
  { id: 'home-textiles', label: 'Home Textiles' },
  { id: 'delivery', label: 'Delivery Offers' },
];

export function resolveOfferCategory(offer: PromoOffer): Exclude<OfferFilterCategory, 'all'> {
  if (offer.offerCategory) return offer.offerCategory;
  if (offer.freePickupPerk || offer.actionType === 'scheduled-pickup') return 'delivery';
  if (offer.targetCategory === 'dry-clean') return 'dry-clean';
  if (offer.targetCategory === 'premium-iron' || offer.targetCategory === 'wash-iron') return 'ironing';
  if (offer.targetCategory === 'home-textiles') return 'home-textiles';
  return 'wash-fold';
}

export function getOfferTerms(offer: PromoOffer): string[] {
  if (offer.terms && offer.terms.length > 0) return offer.terms;
  const lines = [
    offer.minOrderValue > 0
      ? `Valid on orders of ₹${offer.minOrderValue} or above.`
      : 'No minimum order value required.',
    offer.freePickupPerk
      ? 'Includes complimentary doorstep pickup & return delivery.'
      : `Apply code ${offer.code} at checkout to unlock ${offer.discountLabel}.`,
    'Cannot be clubbed with another promotional code on the same order.',
  ];
  return lines;
}

export async function copyCodeToClipboard(code: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(code);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const el = document.createElement('textarea');
    el.value = code;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}
