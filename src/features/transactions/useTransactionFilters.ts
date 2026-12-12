import { useSearchParams } from 'react-router-dom';
import { CategorySchema } from '../../api/schemas';
import { DEFAULT_SORT, SORT_OPTIONS, type SortOption, type TransactionFilters } from '../../api/transactions';

const isSortOption = (value: string | null): value is SortOption =>
    SORT_OPTIONS.includes(value as SortOption);

export function useTransactionFilters(): {
  filters: TransactionFilters;
  setFilter: (key: keyof TransactionFilters, value: string) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;
} {
    const [params, setParams] = useSearchParams();

    const sortParam = params.get('sort');
    const filters: TransactionFilters = {
        q: params.get('q') ?? '',
        category: CategorySchema.safeParse(params.get('category')).data ?? null,
        sort: isSortOption(sortParam) ? sortParam : DEFAULT_SORT,
    };

    const setFilter = (key: keyof TransactionFilters, value: string) => {
        setParams(
          (prev) => {
            const next = new URLSearchParams(prev);
            if (value) next.set(key, value);
            else next.delete(key);
            return next;
          },
          { replace: true }, // don't add a history entry per keystroke
        );
    };

    const clearFilters = () => setParams({}, { replace: true });

    const hasActiveFilters = Boolean(filters.q || filters.category);

    return { filters, setFilter, clearFilters, hasActiveFilters };
}