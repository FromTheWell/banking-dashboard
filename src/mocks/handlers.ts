import { delay, http, HttpResponse } from 'msw';
import { accounts, transactions } from './data';
import { SORT_OPTIONS, DEFAULT_SORT, type SortOption } from '../api/transactions';

// Simulated network latency, skipped under Vitest so tests stay fast.
const LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 400;

export const handlers = [
  http.get('/api/accounts', async () => {
    await delay(LATENCY_MS);
    return HttpResponse.json(accounts);
  }),

  http.get('/api/accounts/:accountId/transactions', async ({ params, request }) => {
    await delay(LATENCY_MS);

    const { accountId } = params;

    if (!accounts.some((a) => a.id === accountId)) {
      return HttpResponse.json({ error: 'Account not found' }, { status: 404 });
    }

    const url = new URL(request.url);
    const q = url.searchParams.get('q')?.trim().toLowerCase() ?? '';
    const category = url.searchParams.get('category');
    const sortParam = url.searchParams.get('sort');
    const sort: SortOption = SORT_OPTIONS.includes(sortParam as SortOption)
      ? (sortParam as SortOption)
      : DEFAULT_SORT;

    let result = transactions.filter((t) => t.accountId === accountId);
    if (q) result = result.filter((t) => t.description.toLowerCase().includes(q));
    if (category) result = result.filter((t) => t.category === category);

    const [field, dir] = sort.split('_');
    result = [...result].sort((a, b) => {
      const diff =
        field === 'amount'
          ? a.amount.minorUnits - b.amount.minorUnits
          : a.date.localeCompare(b.date);
      return dir === 'asc' ? diff : -diff;
    });

    return HttpResponse.json(result);
  }),
];
