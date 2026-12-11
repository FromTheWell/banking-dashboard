export type AccountType = 'checking' | 'savings' | 'credit';

export interface Account {
  id: string;
  bank: string;
  name: string;
  type: AccountType;
  iban: string;
  balance: number;
  currency: 'EUR' | 'USD';
}

export const accounts: Account[] = [
  {
    id: 'acc-001',
    bank: 'Banco Aurora',
    name: 'Cuenta Nómina',
    type: 'checking',
    iban: 'ES91 0000 0000 0000 0000 1234',
    balance: 3245.67,
    currency: 'EUR',
  },
  {
    id: 'acc-002',
    bank: 'Banco Aurora',
    name: 'Cuenta Ahorro',
    type: 'savings',
    iban: 'ES12 0000 0000 0000 0000 5678',
    balance: 12890.0,
    currency: 'EUR',
  },
  {
    id: 'acc-003',
    bank: 'Caja Horizonte',
    name: 'Tarjeta Oro',
    type: 'credit',
    iban: 'ES45 0000 0000 0000 0000 9012',
    balance: -432.15,
    currency: 'EUR',
  },
  {
    id: 'acc-004',
    bank: 'Nébula Bank',
    name: 'Cuenta en Dólares',
    type: 'checking',
    iban: 'ES78 0000 0000 0000 0000 3456',
    balance: 1520.4,
    currency: 'USD',
  },
];
