import { Shell } from './components/Shell'
import { ToastProvider } from './components/ui'
import { AppProvider, useApp, type Page } from './lib/app'
import Dashboard from './features/dashboard'
import Admissions from './features/admissions'
import Attendance from './features/attendance'
import Expenses from './features/expenses'
import Performance from './features/performance'
import Reports from './features/reports'
import Settings from './features/settings'

const screens: Record<Page, () => React.JSX.Element> = {
  dashboard: Dashboard, admissions: Admissions, attendance: Attendance, expenses: Expenses,
  performance: Performance, reports: Reports, settings: Settings,
}

function Current() {
  const { page } = useApp()
  const Screen = screens[page]
  return <Screen key={page} />
}

export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <Shell><Current /></Shell>
      </ToastProvider>
    </AppProvider>
  )
}
