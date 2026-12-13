import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { createQueryClient } from './api/queryClient'
import App from './App.tsx'
import './styles/global.scss'

const queryClient = createQueryClient()

// BASE_URL is "/" locally and "/<repo>/" on GitHub Pages (`vite build --base`).
const baseUrl = import.meta.env.BASE_URL

// The mock API runs in dev, and in builds made with VITE_ENABLE_MOCKS=true
// (the GitHub Pages demo, which has no real API). Other builds leave it out.
async function enableMocking() {
  if (!import.meta.env.DEV && import.meta.env.VITE_ENABLE_MOCKS !== 'true')
    return
  const { worker } = await import('./mocks/browser')
  await worker.start({
    serviceWorker: { url: `${baseUrl}mockServiceWorker.js` },
    quiet: !import.meta.env.DEV, // no MSW messages in the demo's console
  })
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter basename={baseUrl}>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </StrictMode>,
  )
})
