import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

// iOS home-screen bug: the page ends above the screen bottom (iOS paints the rest itself), so the
// home indicator is outside the page and the menu doesn't need its safe-area padding.
function setNavPadding() {
  const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone
  const screenH = innerWidth < innerHeight ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height)
  const short = standalone && innerHeight < screenH - 1
  document.documentElement.style.setProperty('--nav-pb', short ? '0px' : 'env(safe-area-inset-bottom)')
}
setNavPadding()
addEventListener('resize', setNavPadding)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
