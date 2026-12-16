import { useState, type ReactNode } from 'react'
import { Bell, ChartColumn, Dumbbell, Moon, Sun, Fingerprint, LayoutGrid, Menu, Plus, Search, Settings, Star, UserPlus, Wallet, X } from 'lucide-react'
import { pages, roleUser, useApp, type Page } from '../lib/app'
import type { Role } from '../data/types'
import { Avatar, Select, cx } from './ui'
import { AdmissionWizard } from '../features/admissions'
import { MarkModal } from '../features/attendance'

const notes = [
  'Kabir Mehta: fees due in 3 days',
  'Arjun Singh: no check-in today',
  'Daily expense report is ready to send',
]

const icons: Record<Page, ReactNode> = {
  dashboard: <LayoutGrid size={20} />, admissions: <UserPlus size={20} />, attendance: <Fingerprint size={20} />,
  expenses: <Wallet size={20} />, performance: <Star size={20} />, reports: <ChartColumn size={20} />, settings: <Settings size={20} />,
}

function RoleSelect({ className }: { className?: string }) {
  const { role, setRole } = useApp()
  return (
    <Select pill aria-label="View as" value={role} onChange={e => setRole(e.target.value as Role)} className={cx('min-w-52', className)}>
      <option value="admin">View as Admin</option>
      <option value="receptionist">View as Receptionist</option>
      <option value="tutor">View as Tutor</option>
    </Select>
  )
}

// Switch between the new light look (sun) and the earlier dark one (moon).
function LookSwitch({ className }: { className?: string }) {
  const { look, setLook } = useApp()
  const opts = [{ id: 'new' as const, label: 'Light look', icon: <Sun size={17} /> }, { id: 'classic' as const, label: 'Dark look', icon: <Moon size={17} /> }]
  return (
    <div role="radiogroup" aria-label="Look" className={cx('shrink-0 gap-1 rounded-full bg-panel p-1', className ?? 'inline-flex')}>
      {opts.map(o => (
        <button key={o.id} role="radio" aria-checked={look === o.id} aria-label={o.label} onClick={() => setLook(o.id)} title={o.label}
          className={cx('grid size-9 place-items-center rounded-full cursor-pointer transition', look === o.id ? 'bg-ink text-paper' : 'text-zinc-500 hover:text-ink')}>
          {o.icon}
        </button>
      ))}
    </div>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const { page, go, role } = useApp()
  const [menu, setMenu] = useState(false)
  const [bell, setBell] = useState(false)
  const [wizard, setWizard] = useState(false)
  const [mark, setMark] = useState(false)
  const nav = pages.filter(p => p.roles.includes(role))
  const user = roleUser[role]
  // The black + button: new admission for the front desk, mark attendance for tutors.
  const fab = () => (role === 'tutor' ? setMark(true) : setWizard(true))
  const fabLabel = role === 'tutor' ? 'Mark attendance' : 'New admission'
  const tabs = [nav[0], nav[1], nav[2]].filter(Boolean)

  return (
    <div className="min-h-full pb-28 lg:pb-10">
      <div className="bg-lime px-4 py-1.5 text-center text-xs font-semibold text-black">
        Visual prototype: sample data, buttons show the flow only.
      </div>
      <header className="flex items-center gap-3 px-4 pt-5 md:px-8 2xl:px-12">
        <button onClick={() => go('dashboard')} className="flex items-center gap-3 cursor-pointer text-left">
          <span className="grid size-12 place-items-center rounded-full bg-black text-lime"><Dumbbell size={22} /></span>
          <span className="whitespace-nowrap leading-tight">
            <span className="block text-xs text-mute">Welcome back</span>
            <span className="block text-base font-bold">{user.name}</span>
          </span>
        </button>

        <nav className="mx-auto hidden gap-0.5 rounded-full bg-panel p-1 lg:flex">
          {nav.map(p => (
            <button key={p.id} onClick={() => go(p.id)} aria-label={p.label} title={p.label}
              className={cx('group flex h-11 items-center rounded-full px-3 text-sm font-semibold cursor-pointer transition-colors', page === p.id ? 'bg-ink text-paper' : 'text-zinc-500 hover:bg-panel2 hover:text-ink focus-visible:bg-panel2 focus-visible:text-ink')}>
              {icons[p.id]}
              {/* label slides open on hover or keyboard focus; the current page keeps it open */}
              <span className={cx('overflow-hidden whitespace-nowrap transition-all duration-200', page === p.id ? 'ml-2 max-w-40' : 'max-w-0 group-hover:ml-2 group-hover:max-w-40 group-focus-visible:ml-2 group-focus-visible:max-w-40')}>{p.label}</span>
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <LookSwitch className="hidden sm:inline-flex" />
          <RoleSelect className="hidden sm:flex" />
          <button aria-label="Search" className="hidden size-11 place-items-center rounded-full bg-panel sm:grid cursor-pointer"><Search size={18} /></button>
          <div className="relative">
            <button aria-label="Notifications" onClick={() => setBell(!bell)} className="relative grid size-11 place-items-center rounded-full bg-panel cursor-pointer">
              <Bell size={18} /><span className="absolute right-3 top-3 size-2 rounded-full bg-bad" />
            </button>
            {bell && (
              <div className="pop absolute right-0 z-40 mt-2 w-72 card p-2 shadow-xl">
                {notes.map(n => <p key={n} className="rounded-2xl px-3 py-2.5 text-sm hover:bg-panel2">{n}</p>)}
              </div>
            )}
          </div>
          <span className="hidden sm:block" title={`${user.name}, ${user.title}`}><Avatar name={user.name} size={44} /></span>
          <button aria-label="Menu" onClick={() => setMenu(!menu)} className="grid size-11 place-items-center rounded-full bg-panel lg:hidden cursor-pointer">{menu ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </header>

      {menu && (
        <div className="pop mx-4 mt-3 grid gap-1 card p-3 lg:hidden">
          {nav.map(p => (
            <button key={p.id} onClick={() => { go(p.id); setMenu(false) }} className={cx('flex h-12 items-center gap-3 rounded-full px-4 text-left text-sm font-semibold', page === p.id ? 'bg-ink text-paper' : 'text-ink hover:bg-panel2')}>{icons[p.id]}{p.label}</button>
          ))}
          <RoleSelect className="mt-2 w-full bg-panel2 sm:hidden" />
          <div className="mt-2 flex items-center justify-between gap-3 px-2 sm:hidden"><span className="text-sm font-semibold">Look</span><LookSwitch className="inline-flex bg-panel2" /></div>
        </div>
      )}

      <main className="px-4 py-6 md:px-8 md:py-8 2xl:px-12">{children}</main>

      {/* Desktop floating action button */}
      <button onClick={fab} aria-label={fabLabel} title={fabLabel} className="fixed bottom-8 right-8 z-30 hidden size-16 place-items-center rounded-full bg-ink text-paper shadow-[0_12px_30px_-8px_rgba(0,0,0,.5)] hover:scale-105 transition cursor-pointer lg:grid">
        <Plus size={28} />
      </button>

      {/* Phone tab bar with the centre + button */}
      <nav className="fixed inset-x-0 bottom-0 z-30 lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 items-end rounded-t-[32px] bg-panel px-3 pb-[max(env(safe-area-inset-bottom),12px)] pt-2 shadow-[0_-8px_30px_-12px_rgba(0,0,0,.18)]">
          {[tabs[0], tabs[1]].map(p => p && <Tab key={p.id} p={p.id} label={p.label} />)}
          <div className="grid justify-center">
            <button onClick={fab} aria-label={fabLabel} className="-mt-9 grid size-16 place-items-center rounded-full bg-ink text-paper shadow-[0_12px_24px_-8px_rgba(0,0,0,.5)] cursor-pointer"><Plus size={28} /></button>
          </div>
          {tabs[2] ? <Tab p={tabs[2].id} label={tabs[2].label} /> : <span />}
          <button onClick={() => { setMenu(true); scrollTo({ top: 0 }) }} className="grid justify-items-center gap-1 py-1 text-[11px] font-semibold text-zinc-400 cursor-pointer"><Menu size={20} />More</button>
        </div>
      </nav>

      <AdmissionWizard open={wizard} onClose={() => setWizard(false)} />
      <MarkModal open={mark} onClose={() => setMark(false)} />
    </div>
  )
}

function Tab({ p, label }: { p: Page; label: string }) {
  const { page, go } = useApp()
  return (
    <button onClick={() => go(p)} className={cx('grid justify-items-center gap-1 py-1 text-[11px] font-semibold cursor-pointer', page === p ? 'text-ink' : 'text-zinc-400')}>
      {icons[p]}{label}
    </button>
  )
}
