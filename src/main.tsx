import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App'
import { ToastProvider } from './context/ToastContext'
import { AuthProvider } from './context/AuthContext'
import { FoodProvider } from './context/FoodContext'
import { ReviewProvider } from './context/ReviewContext'

// Providers wrap the whole app so every page can use toast, auth and food data.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <FoodProvider>
            <ReviewProvider>
              <App />
            </ReviewProvider>
          </FoodProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>,
)
