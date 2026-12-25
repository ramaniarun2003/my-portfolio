import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/site.css'
import GravityCats from './components/GravityCats.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GravityCats />
  </StrictMode>,
)
