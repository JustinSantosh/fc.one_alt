import { useState, type ReactNode } from 'react'
import { Bell, Dumbbell, Menu, Search, X } from 'lucide-react'
import { pages, roleUser, useApp } from '../lib/app'
import type { Role } from '../data/types'
import { Avatar, cx } from './ui'

const notes = [
  'Kabir Mehta: fees due in 3 days',
  'Arjun Singh: no check-in today',
  'Daily expense report is ready to send',
]

export function Shell({ children }: { children: ReactNode }) {
  const { page, go, role, setRole } = useApp()
  const [menu, setMenu] = useState(false)
  const [bell, setBell] = useState(false)
  const nav = pages.filter(p => p.roles.includes(role))
  const user = roleUser[role]

  return (
    <div className="min-h-full">
      <div className="bg-lime/95 px-4 py-1.5 text-center text-xs font-semibold text-black">
        Visual prototype: sample data, buttons show the flow only.
      </div>
      <header className="sticky top-0 z-40 border-b border-line/60 bg-bg/85 backdrop-blur">
        <div className="mx-auto flex max-w-[1320px] items-center gap-4 px-4 py-3 md:px-6">
          <button onClick={() => go('dashboard')} className="flex items-center gap-3 cursor-pointer">
            <span className="grid size-11 place-items-center rounded-xl bg-lime text-black"><Dumbbell size={22} /></span>
            <span className="text-left leading-tight">
              <span className="block text-lg font-bold">Aakar Gym</span>
              <span className="block text-xs text-mute">Gym management</span>
            </span>
          </button>

          <nav className="mx-auto hidden rounded-full border border-line bg-panel p-1 lg:flex">
            {nav.map(p => (
              <button key={p.id} onClick={() => go(p.id)} className={cx('h-10 rounded-full px-4 text-sm font-medium cursor-pointer transition', page === p.id ? 'bg-white text-black' : 'text-zinc-400 hover:text-white')}>{p.label}</button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <select aria-label="View as" value={role} onChange={e => setRole(e.target.value as Role)} className="hidden h-11 rounded-full border border-line bg-panel px-3 text-sm sm:block">
              <option value="admin">View as Admin</option>
              <option value="receptionist">View as Receptionist</option>
              <option value="tutor">View as Tutor</option>
            </select>
            <button aria-label="Search" className="hidden size-11 place-items-center rounded-full border border-line bg-panel sm:grid cursor-pointer"><Search size={18} /></button>
            <div className="relative">
              <button aria-label="Notifications" onClick={() => setBell(!bell)} className="relative grid size-11 place-items-center rounded-full border border-line bg-panel cursor-pointer">
                <Bell size={18} /><span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-orange" />
              </button>
              {bell && (
                <div className="pop absolute right-0 mt-2 w-72 card p-2">
                  {notes.map(n => <p key={n} className="rounded-xl px-3 py-2.5 text-sm hover:bg-panel2">{n}</p>)}
                </div>
              )}
            </div>
            <span title={`${user.name}, ${user.title}`}><Avatar name={user.name} size={44} /></span>
            <button aria-label="Menu" onClick={() => setMenu(!menu)} className="grid size-11 place-items-center rounded-full border border-line bg-panel lg:hidden cursor-pointer">{menu ? <X size={18} /> : <Menu size={18} />}</button>
          </div>
        </div>
        {menu && (
          <div className="grid gap-1 border-t border-line p-3 lg:hidden">
            {nav.map(p => (
              <button key={p.id} onClick={() => { go(p.id); setMenu(false) }} className={cx('h-11 rounded-xl px-4 text-left text-sm font-medium', page === p.id ? 'bg-white text-black' : 'text-zinc-300')}>{p.label}</button>
            ))}
            <select aria-label="View as" value={role} onChange={e => setRole(e.target.value as Role)} className="mt-2 h-11 rounded-xl border border-line bg-panel px-3 text-sm sm:hidden">
              <option value="admin">View as Admin</option>
              <option value="receptionist">View as Receptionist</option>
              <option value="tutor">View as Tutor</option>
            </select>
          </div>
        )}
      </header>
      <main className="mx-auto max-w-[1320px] px-4 py-6 md:px-6 md:py-8">{children}</main>
    </div>
  )
}
