import { useEffectEvent, useId, useLayoutEffect, useRef } from 'react'
import { ApiError } from '../../api/client'
import { TransactionDetail } from './TransactionDetail'
import { useTransaction } from './useTransaction'
import styles from './TransactionDetailPanel.module.scss'

type Props = { accountId: string; transactionId: string; onClose: () => void }

/**
 * A side panel built on the native modal <dialog>: the browser traps focus
 * inside it, closes it on Escape, makes the list behind it inert, and returns
 * focus to the link that opened it.
 */
export function TransactionDetailPanel({
  accountId,
  transactionId,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingId = useId()
  const query = useTransaction(accountId, transactionId)

  // Called by the dialog's close event; always sees the latest onClose.
  const handleClose = useEffectEvent(() => onClose())

  // Layout effect: open before paint, so the panel never flashes as a non-modal.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    // Escape, the close button and a backdrop click all end in this event.
    // It arrives after close() returns, so a stale one can land once the
    // dialog is open again (StrictMode runs this effect, its cleanup, then the
    // effect again). Only a dialog that is still closed was really closed.
    const onDialogClose = () => {
      if (!dialog.open) handleClose()
    }
    dialog.addEventListener('close', onDialogClose)
    return () => {
      // Closed from outside (e.g. the back button): close it without
      // reporting back, so the browser still returns focus to the list.
      dialog.removeEventListener('close', onDialogClose)
      dialog.close()
    }
  }, [])

  const notFound = query.error instanceof ApiError && query.error.status === 404

  return (
    <dialog
      ref={dialogRef}
      className={styles.panel}
      aria-labelledby={headingId}
      // A click on the dialog itself, not its content, is on the backdrop.
      onClick={(e) => {
        if (e.target === e.currentTarget) dialogRef.current?.close()
      }}
    >
      <div className={styles.content}>
        <button
          type="button"
          className={styles.close}
          onClick={() => dialogRef.current?.close()}
        >
          Close
        </button>

        {query.isSuccess ? (
          <TransactionDetail transaction={query.data} headingId={headingId} />
        ) : (
          <h2 id={headingId} className={styles.heading}>
            Transaction details
          </h2>
        )}

        {query.isPending && <p role="status">Loading transaction…</p>}

        {notFound && <p>We couldn't find this transaction.</p>}

        {query.isError && !notFound && (
          <div role="alert">
            <p>We couldn't load this transaction.</p>
            <button type="button" onClick={() => query.refetch()}>
              Try again
            </button>
          </div>
        )}
      </div>
    </dialog>
  )
}
