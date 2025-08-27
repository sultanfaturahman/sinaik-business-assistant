import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './pages/App'
import './index.css'
import { enableOffline } from './lib/firebase'

// Initialize App Check debug mode in development
if (import.meta.env.DEV) {
  import('./lib/appcheck-debug')
}

enableOffline()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
