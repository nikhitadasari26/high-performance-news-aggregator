import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import AppSlow from './App-slow.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppSlow />
  </StrictMode>,
)
