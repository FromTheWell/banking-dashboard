import type { Category } from '../../api/schemas'

// Display names for categories, shared by the filter and the table.
// Typed by Category, so adding a category to the schema without a label fails the build.
export const CATEGORY_LABELS: Record<Category, string> = {
  groceries: 'Groceries',
  transport: 'Transport',
  bills: 'Bills',
  salary: 'Salary',
  shopping: 'Shopping',
  other: 'Other',
}
