import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Bell, ChartColumn, Dumbbell, IndianRupee, Moon, Sun, Fingerprint, LayoutGrid, Menu, Search, Settings, Star, UserPlus, Wallet, X } from 'lucide-react'
import { pages, roleUser, useApp, type Page } from '../lib/app'
import type { Role } from '../data/types'
import { Avatar, Select, cx } from './ui'

const notes: { icon: ReactNode; tone: string; title: string; text: string; time: string; go: Page }[] = [
  { icon: <IndianRupee size={16} />, tone: 'bg-sun', title: 'Fees due soon', text: 'Kabir Mehta’s fees of ₹2,200 are due in 3 days.', time: '10 min ago', go: 'admissions' },
  { icon: <Fingerprint size={16} />, tone: 'bg-rose', title: 'No check-in today', text: 'Arjun Singh hasn’t scanned in for the 5 PM batch.', time: '1 h ago', go: 'attendance' },
  { icon: <Wallet size={16} />, tone: 'bg-lime', title: 'Report ready', text: 'Today’s expense report is ready to send to the admin.', time: '2 h ago', go: 'expenses' },
  { icon: <UserPlus size={16} />, tone: 'bg-purple', title: 'New admission', text: 'Tanvi Mishra joined Yoga & Pilates.', time: 'Yesterday', go: 'admissions' },
]

// Notifications pop-up: a proper panel with a header, unread dots, times and links to the right page.
function Notifications() {
  const { go } = useApp()
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState([0, 1, 2])
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const down = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('mousedown', down); addEventListener('keydown', key)
    return () => { removeEventListener('mousedown', down); removeEventListener('keydown', key) }
  }, [open])
  return (
    <div className="relative" ref={box}>
      <button aria-label={`Notifications, ${unread.length} unread`} aria-expanded={open} onClick={() => setOpen(!open)} className={cx('relative grid size-11 place-items-center rounded-full cursor-pointer', open ? 'bg-ink text-paper' : 'bg-panel')}>
        <Bell size={18} />
        {unread.length > 0 && <span className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-bad text-[10px] font-bold text-white ring-2 ring-bg">{unread.length}</span>}
      </button>
      {open && (
        <div className="pop absolute right-0 z-40 mt-3 w-[min(380px,calc(100vw-2rem))] rounded-[26px] border border-line bg-panel p-2 shadow-[0_18px_50px_-12px_rgba(0,0,0,.35)]">
          <div className="flex items-center justify-between px-3 pb-2 pt-2">
            <p className="text-base font-bold">Notifications</p>
            <button disabled={!unread.length} onClick={() => setUnread([])} className="rounded-full px-3 py-1.5 text-xs font-semibold text-mute hover:bg-panel2 hover:text-ink cursor-pointer disabled:opacity-40 disabled:cursor-default">Mark all as read</button>
          </div>
          <div className="grid gap-1">
            {notes.map((n, i) => (
              <button key={n.title} onClick={() => { setUnread(u => u.filter(x => x !== i)); go(n.go); setOpen(false) }}
                className={cx('flex w-full items-start gap-3 rounded-[18px] p-3 text-left cursor-pointer hover:bg-panel2', unread.includes(i) && 'bg-panel2/60')}>
                <span className={cx('grid size-10 shrink-0 place-items-center rounded-full text-black', n.tone)}>{n.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2"><b className="text-sm">{n.title}</b><span className="shrink-0 text-[11px] text-mute">{n.time}</span></span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-zinc-600">{n.text}</span>
                </span>
                {unread.includes(i) && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-bad" aria-label="Unread" />}
              </button>
            ))}
          </div>
          <p className="px-3 pb-1 pt-2 text-center text-xs text-mute">You’re all caught up for today.</p>
        </div>
      )}
    </div>
  )
}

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
  const nav = pages.filter(p => p.roles.includes(role))
  const user = roleUser[role]
  const tabs = [nav[0], nav[1], nav[2]].filter(Boolean)

  return (
    <div className="min-h-full pb-24 lg:pb-10">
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
          <Notifications />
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

      {/* Phone tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4 rounded-t-[32px] bg-panel px-3 pb-[max(env(safe-area-inset-bottom),12px)] pt-3 shadow-[0_-8px_30px_-12px_rgba(0,0,0,.18)]">
          {tabs.map(p => <Tab key={p.id} p={p.id} label={p.label} />)}
          <button onClick={() => { setMenu(true); scrollTo({ top: 0 }) }} className="grid justify-items-center gap-1 py-1 text-[11px] font-semibold text-zinc-400 cursor-pointer"><Menu size={20} />More</button>
        </div>
      </nav>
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
