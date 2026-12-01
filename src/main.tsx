import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

// iOS home-screen apps report a viewport shorter than the screen (by the status bar height),
// leaving an empty strip under the menu. Standalone apps fill the whole screen, so use its real height.
function setAppHeight() {
  const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone
  const screenH = innerWidth < innerHeight ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height)
  document.documentElement.style.setProperty('--app-h', `${standalone ? Math.max(innerHeight, screenH) : innerHeight}px`)
}
setAppHeight()
addEventListener('resize', setAppHeight)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
