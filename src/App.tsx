import { Link, Route, Routes } from 'react-router-dom'
import { AccountsPage } from './features/accounts/AccountsPage'
import { TransactionsPage } from './features/transactions/TransactionsPage'
import { PaymentPage } from './features/payments/PaymentPage'
import styles from './App.module.scss'

function App() {
  return (
    <>
      <header className={styles.header}>
        <div className={styles.inner}>
          <Link to="/" className={styles.brand}>
            {/* Decorative: the link's name comes from the text. */}
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" />
            Open Banking Dashboard
          </Link>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<AccountsPage />} />
        <Route path="/accounts/:accountId" element={<TransactionsPage />} />
        <Route path="/payments/new" element={<PaymentPage />} />
        <Route
          path="*"
          element={
            <main>
              <h1>Page not found</h1>
              <Link to="/">Back to accounts</Link>
            </main>
          }
        />
      </Routes>
    </>
  )
}

export default App
