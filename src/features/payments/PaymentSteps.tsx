import styles from './PaymentSteps.module.scss'

const STEPS = [
  { name: 'form', label: 'Details' },
  { name: 'review', label: 'Review' },
  { name: 'done', label: 'Done' },
] as const

export type PaymentStepName = (typeof STEPS)[number]['name']

type Props = { current: PaymentStepName }

/**
 * "1 Details → 2 Review → 3 Done". A list, not navigation: the steps aren't
 * links, the buttons in each step move the user on. aria-current="step" tells
 * screen readers where they are; finished steps also say "completed".
 */
export function PaymentSteps({ current }: Props) {
  const currentIndex = STEPS.findIndex((s) => s.name === current)

  return (
    <ol className={styles.steps} aria-label="Payment steps">
      {STEPS.map((step, i) => {
        const completed = i < currentIndex
        const isCurrent = i === currentIndex
        return (
          <li
            key={step.name}
            aria-current={isCurrent ? 'step' : undefined}
            className={`${styles.step} ${completed ? styles.completed : ''} ${isCurrent ? styles.current : ''}`}
          >
            <span className={styles.marker} aria-hidden="true">
              {completed ? '✓' : i + 1}
            </span>
            {step.label}
            {completed && <span className="visually-hidden"> (completed)</span>}
          </li>
        )
      })}
    </ol>
  )
}
