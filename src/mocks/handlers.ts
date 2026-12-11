import { http, HttpResponse } from 'msw';
import { accounts } from './data';

export const handlers = [
  http.get('/api/accounts', () => HttpResponse.json(accounts)),
];
