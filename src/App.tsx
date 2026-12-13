import { Link, Route, Routes } from 'react-router-dom'
import { AccountsPage } from './features/accounts/AccountsPage'
import { TransactionsPage } from './features/transactions/TransactionsPage'
import { PaymentPage } from './features/payments/PaymentPage'

function App() {
  return (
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
  )
}

export default App
