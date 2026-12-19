import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { ErrorBoundary } from './components/ErrorBoundary'
import { installStaleBuildRecovery } from './lib/stale-build'
import './index.css'

installStaleBuildRecovery()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Last resort: App puts a boundary round each page, but nothing may blank the site. */}
    <ErrorBoundary>
      {/* BASE_URL keeps routes correct under a GitHub Pages project path. */}
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
)
