import styles from './PrivacyToggle.module.scss'

type Props = { shown: boolean; onToggle: () => void }

/**
 * Eye button that shows or hides every balance in the app. Icon-only, so its
 * accessible name says what a press will do: "Show balances" / "Hide balances".
 */
export function PrivacyToggle({ shown, onToggle }: Props) {
  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={onToggle}
      aria-label={shown ? 'Hide balances' : 'Show balances'}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
        <circle cx="12" cy="12" r="3" />
        {/* Crossed-out eye while shown: pressing it hides the balances. */}
        {shown && <path d="M3 3l18 18" />}
      </svg>
    </button>
  )
}
