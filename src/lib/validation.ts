import type { CurrencyCode, DonationMethod } from '../types/campaign';

export const CURRENCIES: CurrencyCode[] = [
  'VES',
  'USD',
  'EUR',
  'ARS',
  'MXN',
  'COP',
  'CLP',
  'PEN',
];

export const DONATION_METHODS: DonationMethod[] = [
  'Pago Móvil',
  'Transferencia',
  'Efectivo',
  'Otro',
];

export const LIMITS = {
  colleagueName: { min: 2, max: 80 },
  colleagueRole: { min: 2, max: 100 },
  headline: { min: 8, max: 140 },
  subheadline: { min: 10, max: 280 },
  situationTitle: { min: 4, max: 100 },
  storyParagraph1: { min: 10, max: 1000 },
  storyParagraphOther: { max: 1000 },
  pullQuote: { max: 240 },
  deadlineLabel: { max: 80 },
  organizerName: { min: 2, max: 80 },
  organizerContact: { max: 120 },
  bankTitle: { max: 80 },
  bankHolder: { max: 100 },
  bankIdentifier: { max: 100 },
  bankAlias: { max: 80 },
  digitalWalletLabel: { max: 60 },
  digitalWalletValue: { max: 120 },
  transferNote: { max: 160 },
  needTitle: { max: 80 },
  needDetail: { max: 200 },
  goalAmount: { min: 1, max: 10000000 },
  initialRaised: { min: 0, max: 10000000 },
  donationDisplayName: { min: 1, max: 80 },
  donationAmount: { min: 0.01, max: 1000000 },
  donationNote: { max: 300 },
  messageAuthorName: { min: 1, max: 80 },
  messageRelationship: { max: 60 },
  messageBody: { min: 5, max: 800 },
  updateTitle: { min: 3, max: 120 },
  updateBody: { min: 10, max: 1200 },
  updateDateLabel: { min: 2, max: 40 },
} as const;

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  if (currency === 'VES') {
    const formatted = new Intl.NumberFormat('es-VE', {
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
      minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
    return `Bs. ${formatted}`;
  }
  try {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${amount.toLocaleString('es-ES')} ${currency}`;
  }
}

export function formatShortDate(
  timestamp: { toDate?: () => Date } | null | undefined
): string {
  if (!timestamp || typeof timestamp.toDate !== 'function') {
    return 'Reciente';
  }
  const date = timestamp.toDate();
  return new Intl.DateTimeFormat('es-VE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function getSuggestedAmounts(currency: CurrencyCode): number[] {
  switch (currency) {
    case 'VES':
      return [500, 1500, 3000, 5000];
    case 'ARS':
    case 'CLP':
    case 'COP':
      return [10000, 25000, 50000, 100000];
    case 'MXN':
      return [200, 500, 1000, 2000];
    case 'PEN':
      return [50, 100, 200, 500];
    case 'EUR':
    case 'USD':
    default:
      return [3.5, 5, 10, 20];
  }
}

export function toTimestampMillis(
  ts: { toMillis?: () => number } | null | undefined
): number {
  if (!ts || typeof ts.toMillis !== 'function') {
    return Date.now();
  }
  return ts.toMillis();
}
