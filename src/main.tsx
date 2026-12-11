import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { Sala } from './components/sala/Sala.tsx'

// Ruta única extra, sin router: /sala es el tablero para proyectar en pantalla grande.
const isSala = window.location.pathname.replace(/\/+$/, '') === '/sala'

createRoot(document.getElementById('root')!).render(
  <StrictMode>{isSala ? <Sala /> : <App />}</StrictMode>,
)
