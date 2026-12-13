import { CategorySchema } from '../../api/schemas'
import type { SortOption, TransactionFilters } from '../../api/transactions'
import { CATEGORY_LABELS } from './categoryLabels'
import styles from './TransactionFiltersBar.module.scss'

const SORT_LABELS: Record<SortOption, string> = {
  date_desc: 'Newest first',
  date_asc: 'Oldest first',
  amount_desc: 'Highest amount',
  amount_asc: 'Lowest amount',
}

type Props = {
  filters: TransactionFilters
  onChange: (key: keyof TransactionFilters, value: string) => void
}

export function TransactionFiltersBar({ filters, onChange }: Props) {
  return (
    <form
      role="search"
      className={styles.filters}
      onSubmit={(e) => e.preventDefault()}
    >
      <label htmlFor="txn-search">Search</label>
      <input
        id="txn-search"
        type="search"
        value={filters.q}
        onChange={(e) => onChange('q', e.target.value)}
      />

      <label htmlFor="txn-category">Category</label>
      <select
        id="txn-category"
        value={filters.category ?? ''}
        onChange={(e) => onChange('category', e.target.value)}
      >
        <option value="">All categories</option>
        {CategorySchema.options.map((c) => (
          <option key={c} value={c}>
            {CATEGORY_LABELS[c]}
          </option>
        ))}
      </select>

      <label htmlFor="txn-sort">Sort by</label>
      <select
        id="txn-sort"
        value={filters.sort}
        onChange={(e) => onChange('sort', e.target.value)}
      >
        {Object.entries(SORT_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </form>
  )
}
