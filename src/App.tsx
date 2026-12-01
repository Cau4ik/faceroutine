import { AnimatePresence, motion } from 'framer-motion'
import { BarChart3, CalendarCheck, Droplet, Home, User } from 'lucide-react'
import { useEffect, useState } from 'react'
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
  useEffect(() => {
    window.scrollTo(0, 0) // newer browsers return a Promise here; must not be returned as cleanup
  }, [tab])

  const page = {
    home: <HomePage go={setTab} />,
    water: <WaterPage />,
    schedule: <SchedulePage />,
    stats: <StatsPage />,
    profile: <ProfilePage />,
  }[tab]

  return (
    <div className="mx-auto min-h-dvh max-w-lg px-4 pb-[calc(88px+env(safe-area-inset-bottom))] pt-[max(12px,env(safe-area-inset-top))]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.main key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          {page}
        </motion.main>
      </AnimatePresence>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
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
