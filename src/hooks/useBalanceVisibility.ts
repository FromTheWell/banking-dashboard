import { createContext, useContext } from 'react'

type BalanceVisibility = { shown: boolean; toggle: () => void }

// Provided by App, so the choice holds across pages until the app reloads.
export const BalanceVisibilityContext = createContext<BalanceVisibility | null>(
  null,
)

/** Whether balances are shown, app-wide, and the switch that changes it. */
export function useBalanceVisibility(): BalanceVisibility {
  const value = useContext(BalanceVisibilityContext)
  if (!value) {
    throw new Error('useBalanceVisibility must be used inside <App>')
  }
  return value
}
