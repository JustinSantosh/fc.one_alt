// Dashboard, in the light mobile-app style (grey ground, white cards, black pills, lime highlights).
import { useState } from 'react'
import { ArrowDownWideNarrow, ArrowUpNarrowWide, CalendarCheck, Fingerprint, IndianRupee, Plus, Search, Users, UserRound } from 'lucide-react'
import { api, inr } from '../services/api'
import { Avatar, Badge, Button, Card, CornerLink, Input, Row, Select, Stat, Table, accent, cx } from '../components/ui'
import type { Student } from '../data/types'
import { AdmissionWizard, ScoreRing, fmtDate, statusBadge } from './admissions'
import { MarkModal, attBadge } from './attendance'
import { roleUser, useApp } from '../lib/app'

// Fees per month. The details pop up only while a bar is hovered (or focused / tapped).
export function FinanceChart() {
  const data = api.finance()
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(...data.map(d => d.fees))
  const colors = ['bg-purple', 'hatch', 'bg-orange', 'hatch', 'bg-lime', 'bg-sun']
  return (
    <div className="flex h-60 items-end gap-3 pt-24" onMouseLeave={() => setHover(null)}>
      {data.map((d, i) => (
        <button key={d.month} aria-label={`${d.month} 2026: fees ${inr(d.fees)}, expenses ${inr(d.expenses)}`}
          onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} onClick={() => setHover(hover === i ? null : i)}
          className="group flex flex-1 cursor-pointer flex-col items-center gap-2 outline-none">
          <div className="flex h-36 w-full max-w-12 items-end">
            <div className={cx('relative w-full rounded-full transition-all group-focus-visible:ring-2 group-focus-visible:ring-ink', hover === i && 'brightness-95', colors[i])} style={{ height: `${(d.fees / max) * 100}%` }}>
              {hover === i && (
                <div className={cx('pop pointer-events-none absolute bottom-[calc(100%+10px)] z-10 w-44 float rounded-2xl bg-panel p-3 text-left text-xs',
                  i === 0 ? 'left-0' : i === data.length - 1 ? 'right-0' : 'left-1/2 -translate-x-1/2')}>
                  <p className="mb-1.5 text-sm font-semibold">{d.month} 2026</p>
                  <p className="flex justify-between gap-4"><span><b className="text-orange">●</b> Fees</span><b>{inr(d.fees)}</b></p>
                  <p className="flex justify-between gap-4"><span><b className="text-mint">●</b> Expenses</span><b>-{inr(d.expenses)}</b></p>
                </div>
              )}
            </div>
          </div>
          <span className={cx('text-xs', hover === i ? 'font-semibold text-ink' : 'text-mute')}>{d.month}</span>
        </button>
      ))}
    </div>
  )
}

function Capacity() {
  const dots = Array.from({ length: 112 }, (_, i) => {
    const v = (i * 37) % 17
    return v < 2 ? 'bg-orange' : v < 4 ? 'bg-lime' : v === 4 ? 'bg-ink' : 'bg-panel2'
  })
  return (
    <Card title="Gym capacity" sub="Inside right now" action={<CornerLink />}>
      <div className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-2">{dots.map((d, i) => <span key={i} className={cx('aspect-square rounded-full', d)} />)}</div>
      <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-sm"><span className="italic text-mute">67 of 120 people</span><b className="rounded-full bg-sun px-2.5 py-0.5 text-black">56%</b></div>
    </Card>
  )
}

function TutorDashboard() {
  const [mark, setMark] = useState(false)
  const me = api.staffMember(roleUser.tutor.staffId!)!
  const myCourses = api.courses().filter(c => c.coachId === me.id)
  const myStudents = api.students().filter(s => myCourses.some(c => c.id === s.courseId))
  const att = api.attendanceToday()
  return (
    <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <h1 className="text-[38px] font-semibold leading-[1.05] tracking-tight">Good morning,<br />{me.name.split(' ')[0]}</h1>
        <p className="text-sm text-mute">Tuesday, 15 Dec 2026 · checked in at 05:48</p>
        <Button variant="primary" size="lg" icon={<Fingerprint size={18} />} onClick={() => setMark(true)}>Mark attendance</Button>
        <Card className="grid place-items-center gap-2 text-center" title="My score" sub="November 2026"><ScoreRing score={me.score} size={120} /></Card>
      </div>
      <div className="grid content-start gap-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat icon={<Users size={16} />} label="My students" value={String(myStudents.length)} sub={myCourses.map(c => c.name).join(', ')} />
          <Stat icon={<CalendarCheck size={16} />} label="Came today" value={String(myStudents.filter(s => att.find(a => a.personId === s.id)?.status !== 'absent').length)} sub="Of my students" />
          <Stat icon={<Fingerprint size={16} />} label="My attendance" value="12 / 13" sub="December" trend={2} />
        </div>
        <h2 className="text-2xl font-semibold">My batch today</h2>
        <Table head={['Student', 'Check in', 'Status', 'Valid till']}>
          {myStudents.map(s => {
            const a = att.find(x => x.personId === s.id)!
            return <Row key={s.id}><td><div className="flex items-center gap-3"><Avatar name={s.name} size={34} />{s.name}</div></td><td>{a.checkIn ?? '–'}</td><td>{attBadge(a.status)}</td><td>{fmtDate(s.expiresOn)}</td></Row>
          })}
        </Table>
      </div>
    <MarkModal open={mark} onClose={() => setMark(false)} />
    </div>
  )
}

type SortKey = 'expiry' | 'age' | 'status' | 'visit'
const visitDays = (v: string) => (v === 'Today' ? 0 : v === 'Yesterday' ? 1 : v.includes('week') ? 7 * (parseInt(v) || 1) : v.includes('month') ? 30 * (parseInt(v) || 1) : 99)
const statusRank: Record<Student['status'], number> = { due: 0, inactive: 1, active: 2 }
const sorters: Record<SortKey, (a: Student, b: Student) => number> = {
  expiry: (a, b) => a.expiresOn.localeCompare(b.expiresOn),
  age: (a, b) => a.age - b.age,
  status: (a, b) => statusRank[a.status] - statusRank[b.status],
  visit: (a, b) => visitDays(a.lastVisit) - visitDays(b.lastVisit),
}

export default function Dashboard() {
  const { go, role } = useApp()
  const [wizard, setWizard] = useState(false)
  const [mark, setMark] = useState(false)
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<SortKey>('expiry')
  const [asc, setAsc] = useState(true)
  if (role === 'tutor') return <TutorDashboard />
  const user = roleUser[role]
  const members = api.students().filter(s => s.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (asc ? 1 : -1) * (sorters[sort](a, b) || a.name.localeCompare(b.name))).slice(0, 8)

  return (
    <div className="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)] 2xl:grid-cols-[340px_minmax(0,1fr)]">
      {/* left column: a side rail on wide screens, a two-column block above the main content below that */}
      <aside className="grid content-start gap-4 sm:grid-cols-2 xl:grid-cols-1">
        <div className="sm:col-span-2 xl:col-span-1">
          <p className="text-sm text-mute">15 Dec 2026, 07:20 am · Hi {user.name.split(' ')[0]}</p>
          <h1 className="mt-2 text-[36px] font-light leading-[1.08] tracking-tight text-zinc-500">Manage your <b className="font-bold text-ink">gym</b><br /><b className="font-bold text-ink">Track</b> members</h1>
        </div>
        <div className="flex items-end justify-between gap-3 sm:col-span-2 xl:col-span-1">
          <div className="flex items-center gap-2">
            <span className="text-[72px] font-light leading-none tracking-tighter">67</span>
            <span className="rounded-full bg-sun px-1.5 py-2 text-black text-[10px] font-semibold [writing-mode:vertical-rl] rotate-180">Inside now</span>
          </div>
          <div className="text-right">
            <p className="mb-1.5 text-xs text-mute">Training right now</p>
            <div className="flex justify-end -space-x-2.5">
              {api.students().slice(0, 2).map(s => <Avatar key={s.id} name={s.name} size={40} ring />)}
              <span className="grid size-10 place-items-center rounded-full bg-ink text-xs font-bold text-paper ring-2 ring-panel">65+</span>
            </div>
          </div>
        </div>
        <Button variant="primary" size="lg" icon={<Plus size={18} />} onClick={() => setWizard(true)}>New admission</Button>
        <Button size="lg" icon={<Fingerprint size={18} />} onClick={() => setMark(true)}>Mark attendance</Button>
        <Capacity />
        <div className="relative flex flex-col items-start overflow-hidden rounded-[28px] bg-lime p-5 text-black">
          <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold">Optional extra</span>
          <h3 className="mt-3 text-2xl font-semibold leading-tight">Online fees &amp; reminders</h3>
          <p className="mb-5 mt-1 text-sm text-black/70">Members pay by UPI from a WhatsApp link. Reminders go out before the due date.</p>
          <button className="mt-auto h-12 w-full shrink-0 cursor-pointer rounded-full bg-black font-semibold text-white hover:bg-neutral-800" onClick={() => go('admissions')}>See fees due</button>
        </div>
      </aside>

      {/* main */}
      <div className="grid content-start gap-6">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <Stat icon={<IndianRupee size={16} />} label="Fees collected" value="₹1.41L" sub="1–15 December" trend={2.1} />
            <Stat icon={<Users size={16} />} label="Members" value="89" sub="Active members" trend={-1.8} />
            <Stat icon={<CalendarCheck size={16} />} label="Attendance" value="56" sub="Daily average" trend={-1.3} />
            <Stat icon={<UserRound size={16} />} label="Staff" value="7" sub="6 present today" trend={3.6} />
          </div>
          <Card title="Fees vs expenses" sub="Hover a month to see the numbers" className="xl:pb-3"><FinanceChart /></Card>
        </div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="flex flex-col">
            <div className="mb-3 flex items-center justify-between"><h2 className="text-2xl font-semibold">Tutors</h2><Button size="sm" variant="ghost" onClick={() => go('performance')}>All scores</Button></div>
            <div className="grid flex-1 gap-4 sm:grid-cols-2">
              {api.tutors().slice(0, 2).map((t, i) => (
                <div key={t.id} className="card relative h-full overflow-hidden p-5">
                  <div className="flex items-start justify-between">
                    <div><p className="text-lg font-semibold">{t.name}</p><p className="text-sm text-mute">Personal trainer</p></div>
                    <CornerLink onClick={() => go('performance')} />
                  </div>
                  <div className="mt-4 flex items-center gap-6">
                    <div className="text-sm"><b className="text-2xl font-bold text-ink">{12 + i * 5}+</b><br /><span className="text-mute">Students</span></div>
                    <div className="text-sm"><b className="text-2xl font-bold text-ink">{t.experienceYears}+</b><br /><span className="text-mute">Years</span></div>
                    <div className="ml-auto"><ScoreRing score={t.score} size={60} /></div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5">{t.skills.slice(0, 2).map(s => <Badge key={s}>{s}</Badge>)}<Badge>+{t.skills.length}</Badge></div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col">
            <div className="mb-3 flex items-center justify-between"><h2 className="text-2xl font-semibold">Courses</h2><Button size="sm" variant="ghost" onClick={() => go('settings')}>Manage</Button></div>
            <div className="card flex flex-1 flex-wrap content-start gap-2 p-5">
              {api.courses().map(c => (
                <span key={c.id} className={cx('rounded-full px-3 py-1.5 text-xs font-semibold', accent[c.color])}>{c.name}</span>
              ))}
              {['Morning batch', 'Evening batch', 'Ladies only', 'Kids'].map(x => <span key={x} className="rounded-full border border-line bg-panel px-3 py-1.5 text-xs">{x}</span>)}
            </div>
          </div>
        </div>

        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold">All members</h2>
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <div className="relative w-full sm:w-64"><Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mute" /><Input className="!h-11 !rounded-full !bg-panel pl-10" placeholder="Search" value={q} onChange={e => setQ(e.target.value)} /></div>
              <Select pill aria-label="Sort members by" value={sort} onChange={e => setSort(e.target.value as SortKey)} className="min-w-40 flex-1 sm:flex-none">
                <option value="expiry">Sort: Expiry date</option><option value="age">Sort: Age</option><option value="status">Sort: Status</option><option value="visit">Sort: Last visit</option>
              </Select>
              <button onClick={() => setAsc(!asc)} aria-label={asc ? 'Ascending, switch to descending' : 'Descending, switch to ascending'} title={asc ? 'Ascending' : 'Descending'}
                className="grid size-11 shrink-0 place-items-center rounded-full bg-panel text-ink cursor-pointer hover:bg-panel2">{asc ? <ArrowUpNarrowWide size={18} /> : <ArrowDownWideNarrow size={18} />}</button>
            </div>
          </div>
          <Table head={['Member name', 'Expires', 'Age', 'Status', 'Phone', 'Last visit']}>
            {members.map(s => (
              <Row key={s.id} onClick={() => go('admissions')}>
                <td><div className="flex items-center gap-3"><Avatar name={s.name} size={44} /><div><p className="font-semibold">{s.name}</p><p className="text-xs text-mute">{s.email}</p></div></div></td>
                <td>{fmtDate(s.expiresOn)}</td><td>{s.age}</td><td>{statusBadge(s.status)}</td><td>{s.phone}</td><td>{s.lastVisit}</td>
              </Row>
            ))}
          </Table>
        </div>
      </div>
      <AdmissionWizard open={wizard} onClose={() => setWizard(false)} />
      <MarkModal open={mark} onClose={() => setMark(false)} />
    </div>
  )
}
