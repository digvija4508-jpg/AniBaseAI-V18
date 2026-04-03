import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { RecommendationProvider } from './hooks/useRecommendations'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <RecommendationProvider>
        <App />
      </RecommendationProvider>
    </BrowserRouter>
  </StrictMode>,
)
