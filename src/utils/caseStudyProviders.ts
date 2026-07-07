export type PaymentMethodId = 'card' | 'bank';

export type ProviderId = 'partner_a' | 'partner_b' | 'partner_c';

export interface PaymentMethodOption {
  id: PaymentMethodId;
  label: string;
  description: string;
  enabled: boolean;
}

export interface CardProviderOption {
  id: ProviderId;
  label: string;
  description: string;
  enabled: boolean;
  /** Internal integration — not shown in UI */
  integration: 'moonpay' | 'transak' | 'guardarian' | 'none';
}

export const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'card',
    label: 'Visa / Mastercard',
    description: 'Pay with debit or credit card',
    enabled: true,
  },
  {
    id: 'bank',
    label: 'Bank transfer',
    description: 'SEPA and local bank rails',
    enabled: false,
  },
];

export const CARD_PROVIDERS: CardProviderOption[] = [
  {
    id: 'partner_a',
    label: 'Card Partner A',
    description: 'Recommended · Fast card checkout',
    enabled: true,
    integration: 'moonpay',
  },
  {
    id: 'partner_b',
    label: 'Card Partner B',
    description: 'Global coverage',
    enabled: false,
    integration: 'transak',
  },
  {
    id: 'partner_c',
    label: 'Card Partner C',
    description: 'Alternative card route',
    enabled: false,
    integration: 'guardarian',
  },
];

export function getProviderById(id: ProviderId): CardProviderOption | undefined {
  return CARD_PROVIDERS.find((p) => p.id === id);
}
