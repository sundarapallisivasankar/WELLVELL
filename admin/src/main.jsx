import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import AdminApp from './AdminApp.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { AdminAuthProvider } from './context/AdminAuthContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AdminAuthProvider>
          <AdminApp />
        </AdminAuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
