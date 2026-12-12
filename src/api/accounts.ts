import { apiGet } from './client';
import { AccountsSchema } from './schemas';

export const getAccounts = (signal?: AbortSignal) =>
  apiGet('/accounts', AccountsSchema, signal);