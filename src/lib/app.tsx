// Navigation and the demo role switcher.
// Pages live at plain hash names (#dashboard, #admissions …). When this becomes a full app,
// swap this for React Router; the page components stay unchanged.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Role } from '../data/types'

export type Page = 'dashboard' | 'admissions' | 'attendance' | 'expenses' | 'performance' | 'reports' | 'settings'

export const pages: { id: Page; label: string; roles: Role[] }[] = [
  { id: 'dashboard', label: 'Dashboard', roles: ['admin', 'receptionist', 'tutor'] },
  { id: 'admissions', label: 'Admissions', roles: ['admin', 'receptionist'] },
  { id: 'attendance', label: 'Attendance', roles: ['admin', 'receptionist', 'tutor'] },
  { id: 'expenses', label: 'Expenses', roles: ['admin', 'receptionist'] },
  { id: 'performance', label: 'Performance', roles: ['admin', 'receptionist', 'tutor'] },
  { id: 'reports', label: 'Reports', roles: ['admin'] },
  { id: 'settings', label: 'Settings', roles: ['admin'] },
]

export const roleUser: Record<Role, { name: string; title: string; staffId?: string }> = {
  admin: { name: 'Anil Gupta', title: 'Administrator' },
  receptionist: { name: 'Pooja Sahu', title: 'Receptionist' },
  tutor: { name: 'Rohit Verma', title: 'Tutor', staffId: 'T1' },
}

export type Look = 'new' | 'classic'
interface Ctx { page: Page; go: (p: Page) => void; role: Role; setRole: (r: Role) => void; look: Look; setLook: (l: Look) => void }

// The chosen look is remembered in this browser only.
const readLook = (): Look => { try { return localStorage.getItem('gym-look') === 'classic' ? 'classic' : 'new' } catch { return 'new' } }
const AppCtx = createContext<Ctx>(null as unknown as Ctx)
export const useApp = () => useContext(AppCtx)

const readHash = (): Page => {
  const h = location.hash.slice(1) as Page
  return pages.some(p => p.id === h) ? h : 'dashboard'
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [page, setPage] = useState<Page>(readHash)
  const [role, setRoleState] = useState<Role>('admin')
  const [look, setLookState] = useState<Look>(readLook)
  useEffect(() => {
    if (look === 'classic') document.documentElement.dataset.look = 'classic'
    else delete document.documentElement.dataset.look
  }, [look])
  const setLook = (l: Look) => { setLookState(l); try { localStorage.setItem('gym-look', l) } catch { /* private mode */ } }
  useEffect(() => {
    const on = () => setPage(readHash())
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  const go = (p: Page) => { location.hash = p; setPage(p); scrollTo({ top: 0 }) }
  const setRole = (r: Role) => {
    setRoleState(r)
    if (!pages.find(p => p.id === page)?.roles.includes(r)) go('dashboard')
  }
  return <AppCtx.Provider value={{ page, go, role, setRole, look, setLook }}>{children}</AppCtx.Provider>
}
