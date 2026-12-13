import { useEffect, useState } from 'react'
import styles from './CopyButton.module.scss'

const MESSAGE_MS = 2000

type Props = {
  text: string
  /** The button's accessible name, e.g. "Copy IBAN". */
  label: string
}

/** Icon button that copies `text`, then says "Copied" for a moment. */
export function CopyButton({ text, label }: Props) {
  const [result, setResult] = useState<'idle' | 'copied' | 'failed'>('idle')

  // Clear the message after a moment; cleared early if the panel closes.
  useEffect(() => {
    if (result === 'idle') return
    const timer = setTimeout(() => setResult('idle'), MESSAGE_MS)
    return () => clearTimeout(timer)
  }, [result])

  const copy = async () => {
    try {
      // Missing outside secure contexts (http://), which throws and lands below.
      await navigator.clipboard.writeText(text)
      setResult('copied')
    } catch {
      setResult('failed')
    }
  }

  return (
    <>
      <button
        type="button"
        className={styles.button}
        onClick={copy}
        aria-label={label}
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
          <rect x="9" y="9" width="12" height="12" rx="2" />
          <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
        </svg>
      </button>
      {/* Always in the page, so screen readers announce the text when it changes. */}
      <span
        role="status"
        className={`${styles.message} ${result === 'failed' ? styles.failed : ''}`}
      >
        {result === 'copied' && 'Copied'}
        {result === 'failed' && "Couldn't copy"}
      </span>
    </>
  )
}
