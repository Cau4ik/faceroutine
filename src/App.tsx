import { AnimatePresence, motion } from 'framer-motion'
import { BarChart3, CalendarCheck, Droplet, Home, User } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { TimerProvider } from './features/timer/TimerContext'
import { usePushSync } from './hooks/usePushSync'
import { useTheme } from './hooks/useTheme'
import { HomePage } from './pages/HomePage'
import { ProfilePage } from './pages/ProfilePage'
import { SchedulePage } from './pages/SchedulePage'
import { StatsPage } from './pages/StatsPage'
import { WaterPage } from './pages/WaterPage'
import { AppProvider, useApp } from './store/AppStore'

export type Tab = 'home' | 'water' | 'schedule' | 'stats' | 'profile'

const TABS = [
  { id: 'home', label: 'Главная', icon: Home },
  { id: 'water', label: 'Вода', icon: Droplet },
  { id: 'schedule', label: 'Расписание', icon: CalendarCheck },
  { id: 'stats', label: 'Статистика', icon: BarChart3 },
  { id: 'profile', label: 'Профиль', icon: User },
] as const

function Shell() {
  const { data } = useApp()
  useTheme(data.settings.theme)
  usePushSync(data)
  const [tab, setTab] = useState<Tab>('home')
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => {
    scroller.current?.scrollTo(0, 0)
  }, [tab])

  // iOS scrolls the whole window to show a focused input / time picker and often doesn't scroll back,
  // leaving the menu shifted up. The window itself never needs to scroll here, so snap it back.
  useEffect(() => {
    const reset = () => setTimeout(() => window.scrollY && window.scrollTo(0, 0), 50)
    document.addEventListener('focusout', reset)
    window.visualViewport?.addEventListener('resize', reset)
    return () => {
      document.removeEventListener('focusout', reset)
      window.visualViewport?.removeEventListener('resize', reset)
    }
  }, [])

  const page = {
    home: <HomePage go={setTab} />,
    water: <WaterPage />,
    schedule: <SchedulePage />,
    stats: <StatsPage />,
    profile: <ProfilePage />,
  }[tab]

  return (
    // fixed full-screen column: status-bar spacer, own scroll area, menu as the last row (not position:fixed)
    <div className="fixed inset-x-0 top-0 flex h-[var(--app-h,100dvh)] flex-col bg-bg">
      <div className="h-[env(safe-area-inset-top)] shrink-0" />
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto max-w-lg px-4 pb-6 pt-3">
          <AnimatePresence mode="wait" initial={false}>
            <motion.main key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              {page}
            </motion.main>
          </AnimatePresence>
        </div>
      </div>

      <nav className="z-30 shrink-0 border-t border-line bg-card/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-lg">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              aria-current={tab === id ? 'page' : undefined}
              className={`flex flex-1 flex-col items-center gap-0.5 pb-1 pt-2 text-[10px] font-medium transition-colors ${tab === id ? 'text-accent' : 'text-sub'}`}
            >
              <Icon size={24} strokeWidth={tab === id ? 2.4 : 1.8} />
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <TimerProvider>
        <Shell />
      </TimerProvider>
    </AppProvider>
  )
}
