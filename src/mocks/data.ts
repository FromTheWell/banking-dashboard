import type { Account, Transaction } from '../api/schemas';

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

// Fictional merchants. Currency matches the owning account.
export const transactions: Transaction[] = [
  { id: 'txn-001', accountId: 'acc-001', date: '2026-12-01T09:00:00Z', description: 'Monthly Salary', category: 'salary', amount: { minorUnits: 280000, currency: 'EUR' } },
  { id: 'txn-002', accountId: 'acc-001', date: '2026-12-02T18:45:00Z', description: 'Green Basket Market', category: 'groceries', amount: { minorUnits: -6432, currency: 'EUR' } },
  { id: 'txn-003', accountId: 'acc-001', date: '2026-12-03T08:10:00Z', description: 'City Metro Pass', category: 'transport', amount: { minorUnits: -4000, currency: 'EUR' } },
  { id: 'txn-004', accountId: 'acc-001', date: '2026-12-05T12:00:00Z', description: 'Brightwave Electricity', category: 'bills', amount: { minorUnits: -8915, currency: 'EUR' } },
  { id: 'txn-005', accountId: 'acc-001', date: '2026-12-07T16:20:00Z', description: 'Northwind Apparel', category: 'shopping', amount: { minorUnits: -12999, currency: 'EUR' } },
  { id: 'txn-006', accountId: 'acc-002', date: '2026-12-01T10:00:00Z', description: 'Transfer from Current Account', category: 'other', amount: { minorUnits: 50000, currency: 'EUR' } },
  { id: 'txn-007', accountId: 'acc-003', date: '2026-12-04T20:30:00Z', description: 'Pixel Forge Electronics', category: 'shopping', amount: { minorUnits: -34900, currency: 'EUR' } },
  { id: 'txn-008', accountId: 'acc-003', date: '2026-12-06T13:15:00Z', description: 'Green Basket Market', category: 'groceries', amount: { minorUnits: -8315, currency: 'EUR' } },
  { id: 'txn-009', accountId: 'acc-004', date: '2026-12-02T15:00:00Z', description: 'Skyline Rideshare', category: 'transport', amount: { minorUnits: -2350, currency: 'USD' } },
  { id: 'txn-010', accountId: 'acc-004', date: '2026-12-08T11:40:00Z', description: 'Freelance Invoice Payment', category: 'salary', amount: { minorUnits: 75000, currency: 'USD' } },
  { id: 'txn-011', accountId: 'acc-005', date: '2026-12-03T09:30:00Z', description: 'Harbour Water Co.', category: 'bills', amount: { minorUnits: -3820, currency: 'GBP' } },
  { id: 'txn-012', accountId: 'acc-005', date: '2026-12-09T17:05:00Z', description: 'Corner Grocer', category: 'groceries', amount: { minorUnits: -2745, currency: 'GBP' } },
];
