import type { Timestamp } from 'firebase/firestore';

export type CurrencyCode =
  | 'VES'
  | 'USD'
  | 'EUR'
  | 'ARS'
  | 'MXN'
  | 'COP'
  | 'CLP'
  | 'PEN';

export type DonationMethod =
  | 'Pago Móvil'
  | 'Transferencia'
  | 'Billetera digital'
  | 'PayPal'
  | 'Efectivo'
  | 'Otro';

export type DonationStatus = 'registered' | 'confirmed';

export interface CampaignData {
  id: string;
  colleagueName: string;
  colleagueRole: string;
  headline: string;
  subheadline: string;
  situationTitle: string;
  storyParagraph1: string;
  storyParagraph2: string;
  storyParagraph3: string;
  pullQuote: string;
  goalAmount: number;
  initialRaised: number;
  currency: CurrencyCode;
  deadlineLabel: string;
  organizerName: string;
  organizerContact: string;
  bankTitle: string;
  bankHolder: string;
  bankIdentifier: string;
  bankAlias: string;
  digitalWalletLabel: string;
  digitalWalletValue: string;
  transferNote: string;
  need1Title: string;
  need1Detail: string;
  need1Percent: number;
  need2Title: string;
  need2Detail: string;
  need2Percent: number;
  need3Title: string;
  need3Detail: string;
  need3Percent: number;
  isSampleData: boolean;
  updatedByUid: string;
  updatedAt?: Timestamp | null;
}

export interface DonationRecord {
  id: string;
  campaignId: string;
  authorUid: string;
  displayName: string;
  isAnonymous: boolean;
  amount: number;
  currency: CurrencyCode;
  method: DonationMethod;
  note: string;
  status: DonationStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface SupportMessage {
  id: string;
  campaignId: string;
  authorUid: string;
  authorName: string;
  relationship: string;
  body: string;
  isAnonymous: boolean;
  createdAt?: Timestamp | null;
}

export interface CampaignUpdate {
  id: string;
  campaignId: string;
  authorUid: string;
  title: string;
  body: string;
  dateLabel: string;
  createdAt?: Timestamp | null;
}

export const LOGO_IMAGE = '/images/logo.jpg';
export const FLYER_IMAGE = '/images/flyer.jpg';

export const DEFAULT_CAMPAIGN: CampaignData = {
  id: 'main',
  colleagueName: 'Abraham',
  colleagueRole: 'Campaña solidaria',
  headline: 'Apoyemos a Abraham',
  subheadline:
    'Hoy por él, mañana por ti. Tu aporte en bolívares o compartir esta información hace la diferencia.',
  situationTitle: 'La situación actual',
  storyParagraph1:
    'Abraham atraviesa un momento difícil tras haber perdido un dinero que no le pertenecía al intentar invertirlo.',
  storyParagraph2:
    'Hoy recurre con humildad a quienes puedan tenderle una mano para reponer esa pérdida. No hay un monto mínimo: cualquier cantidad que esté a tu alcance suma de verdad.',
  storyParagraph3: '',
  pullQuote: 'Un error nos puede pasar a todos.',
  goalAmount: 135000,
  initialRaised: 0,
  currency: 'VES',
  deadlineLabel: '',
  organizerName: 'Campaña solidaria',
  organizerContact: '',
  bankTitle: 'Mercantil (0105)',
  bankHolder: 'Abraham',
  bankIdentifier: '33.379.254',
  bankAlias: '0424-3444262',
  digitalWalletLabel: '',
  digitalWalletValue: '',
  transferNote: 'Pago Móvil directo a Abraham.',
  need1Title: '',
  need1Detail: '',
  need1Percent: 0,
  need2Title: '',
  need2Detail: '',
  need2Percent: 0,
  need3Title: '',
  need3Detail: '',
  need3Percent: 0,
  isSampleData: false,
  updatedByUid: '',
};
