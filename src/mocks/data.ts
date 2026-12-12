import type { Account } from '../api/schemas';

// Fictional banks and placeholder IBANs: no real data in mocks.
export const accounts: Account[] = [
  {
    id: 'acc-001',
    bankName: 'Aurelian Bank',
    name: 'Current Account',
    type: 'checking',
    iban: 'ES91 0000 0000 0000 0000 1234',
    balance: { minorUnits: 324567, currency: 'EUR' },
  },
  {
    id: 'acc-002',
    bankName: 'Aurelian Bank',
    name: 'Savings Account',
    type: 'savings',
    iban: 'ES12 0000 0000 0000 0000 5678',
    balance: { minorUnits: 1289000, currency: 'EUR' },
  },
  {
    id: 'acc-003',
    bankName: 'Larkspur Bank',
    name: 'Gold Card',
    type: 'credit',
    iban: 'ES45 0000 0000 0000 0000 9012',
    balance: { minorUnits: -43215, currency: 'EUR' },
  },
  {
    id: 'acc-004',
    bankName: 'Nebula Bank',
    name: 'Dollar Account',
    type: 'checking',
    iban: 'ES78 0000 0000 0000 0000 3456',
    balance: { minorUnits: 152040, currency: 'USD' },
  },
  {
    id: 'acc-005',
    bankName: 'Kestrel Bank',
    name: 'Sterling Account',
    type: 'checking',
    iban: 'GB29 KEST 0000 0000 0078 90',
    balance: { minorUnits: 231055, currency: 'GBP' },
  },
];
