import { StrictMode } from 'react' // React development checks
import { createRoot } from 'react-dom/client' // Mounts React into index.html #root
import { BrowserRouter } from 'react-router-dom' // Enables URL routing across pages
import './index.css' // Global base styles
import App from './App.jsx' // Main CureQ router component

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
