import { Route, Routes } from 'react-router-dom';
import { AccountsPage } from './features/accounts/AccountsPage';
import { TransactionsPage } from './features/transactions/TransactionsPage';

function App() {

  return (
    <Routes>
      <Route path="/" element={<AccountsPage />} />
      <Route path="/accounts/:accountId" element={<TransactionsPage />} />
    </Routes>
  )
}

export default App
