// Reports hub: every report the doc mentions, with download / email buttons.
import { CalendarCheck, Download, FileSpreadsheet, Mail, ReceiptIndianRupee, Star, Users, Wallet } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Button, Chip, DateInput, PageTitle, cx, useToast } from '../components/ui'
import { TODAY } from '../components/pickers'
import { api, inr } from '../services/api'

const reports: { icon: ReactNode; title: string; sub: string; freq: string }[] = [
  { icon: <CalendarCheck size={18} />, title: 'Daily attendance', sub: 'Students and staff, from the fingerprint log', freq: 'Every night, 9 PM' },
  { icon: <CalendarCheck size={18} />, title: 'Monthly attendance', sub: 'Per person, used for staff performance', freq: '1st of every month' },
  { icon: <Wallet size={18} />, title: 'Daily expenses', sub: 'All front desk entries for the day', freq: 'Every night, 9 PM' },
  { icon: <ReceiptIndianRupee size={18} />, title: 'Fees collection', sub: 'Collected, pending and overdue', freq: 'Weekly, Monday' },
  { icon: <Users size={18} />, title: 'Salary sheet', sub: 'Salary, days present, paid status', freq: 'Monthly' },
  { icon: <Star size={18} />, title: 'Staff performance', sub: 'Monthly 0–100 score for each staff member', freq: 'End of month' },
  { icon: <Users size={18} />, title: 'Admissions and renewals', sub: 'New students, expiring memberships', freq: 'Weekly, Monday' },
]

export default function Reports() {
  const toast = useToast()
  const [range, setRange] = useState('This month')
  return (
    <>
      <PageTitle title="Reports" sub="Download any report as Excel or email it to the admin" />
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {['Today', 'This week', 'This month', 'Custom range'].map(r => <Chip key={r} active={range === r} onClick={() => setRange(r)}>{r}</Chip>)}
        {range === 'Custom range' && <span className="flex flex-wrap items-center gap-2"><DateInput pill today aria-label="From" defaultValue="2026-12-01" max={TODAY} /><span className="text-sm text-mute">to</span><DateInput pill today aria-label="To" defaultValue={TODAY} max={TODAY} /></span>}
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <FinanceOverview />
        <div className="grid gap-3">
          {reports.map(r => (
            <div key={r.title} className="card grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-3 rounded-[24px] p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
              <span className="grid size-10 place-items-center rounded-full bg-lime text-black">{r.icon}</span>
              <div><p className="font-semibold">{r.title}</p><p className="text-xs text-mute">{r.sub} · {r.freq}</p></div>
              <div className="col-span-2 flex gap-2 pl-[52px] sm:col-span-1 sm:pl-0">
                <Button size="sm" icon={<FileSpreadsheet size={14} />} onClick={() => toast(r.title + ' downloaded')}>Excel</Button>
                <Button size="sm" icon={<Mail size={14} />} onClick={() => toast(r.title + ' emailed to admin')}>Email</Button>
              </div>
            </div>
          ))}
          <Button variant="primary" icon={<Download size={16} />} onClick={() => toast('All reports downloaded')}>Download all</Button>
        </div>
      </div>
    </>
  )
}

// Fees and expenses for the last six months: totals, a paired bar chart with a scale, and the month-by-month numbers.
function FinanceOverview() {
  const data = api.finance()
  const [hover, setHover] = useState<number | null>(null)
  const fees = data.reduce((a, d) => a + d.fees, 0), spent = data.reduce((a, d) => a + d.expenses, 0)
  const top = 250000, ticks = [250000, 200000, 150000, 100000, 50000, 0]
  const k = (v: number) => `₹${Math.round(v / 1000)}k`
  return (
    <section className="card flex flex-col p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div><h3 className="text-lg font-semibold">Fees and expenses</h3><p className="text-sm text-mute">Last 6 months · hover a month for details</p></div>
        <div className="flex gap-3 text-xs"><span className="flex items-center gap-1.5"><span className="size-3 rounded-full bg-lime" />Fees</span><span className="flex items-center gap-1.5"><span className="size-3 rounded-full bg-orange" />Expenses</span></div>
      </header>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[['Fees collected', inr(fees), ''], ['Expenses', inr(spent), ''], ['Net', inr(fees - spent), 'bg-lime text-black']].map(([l, v, c]) => (
          <div key={l} className={cx('rounded-[20px] bg-panel2 p-3', c)}><p className="text-xs opacity-70">{l}</p><p className="mt-1 text-xl font-bold tracking-tight">{v}</p></div>
        ))}
      </div>
      <div className="relative mt-5 h-64 pl-12" onMouseLeave={() => setHover(null)}>
        {ticks.map(t => (
          <div key={t} className="absolute inset-x-0 flex items-center gap-2" style={{ bottom: 24 + (t / top) * 232 - 7 }}>
            <span className="w-10 text-right text-[11px] text-mute">{k(t)}</span><span className="h-px flex-1 bg-line" />
          </div>
        ))}
        <div className="relative flex h-full items-end gap-2 pb-6">
          {data.map((d, i) => (
            <button key={d.month} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} onClick={() => setHover(hover === i ? null : i)}
              aria-label={`${d.month}: fees ${inr(d.fees)}, expenses ${inr(d.expenses)}`}
              className={cx('relative flex h-full flex-1 cursor-pointer items-end justify-center gap-1.5 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ink', hover === i && 'bg-panel2/70')}>
              <span className="w-[30%] max-w-8 rounded-full bg-lime" style={{ height: `${(d.fees / top) * 100}%` }} />
              <span className="w-[30%] max-w-8 rounded-full bg-orange" style={{ height: `${(d.expenses / top) * 100}%` }} />
              <span className={cx('absolute -bottom-6 text-xs', hover === i ? 'font-semibold text-ink' : 'text-mute')}>{d.month}</span>
              {hover === i && (
                <span className={cx('pop pointer-events-none absolute bottom-[calc(100%-8px)] z-10 w-44 float rounded-2xl bg-panel p-3 text-left text-xs', i === 0 ? 'left-0' : i === data.length - 1 ? 'right-0' : 'left-1/2 -translate-x-1/2')}>
                  <b className="mb-1 block text-sm">{d.month} 2026</b>
                  <span className="flex justify-between"><span>Fees</span><b>{inr(d.fees)}</b></span>
                  <span className="flex justify-between"><span>Expenses</span><b>-{inr(d.expenses)}</b></span>
                  <span className="mt-1 flex justify-between border-t border-line pt-1"><span>Net</span><b>{inr(d.fees - d.expenses)}</b></span>
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-8 scroll-x">
        <table data-right="2 3 4" className="w-full min-w-[420px] text-sm">
          <thead><tr className="text-left text-xs text-mute">{['Month', 'Fees', 'Expenses', 'Net'].map(h => <th key={h} className="pb-2 font-medium">{h}</th>)}</tr></thead>
          <tbody>{data.map(d => (
            <tr key={d.month} className="border-t border-line"><td className="py-2 font-semibold">{d.month} 2026</td><td>{inr(d.fees)}</td><td className="text-mute">-{inr(d.expenses)}</td><td className="font-semibold">{inr(d.fees - d.expenses)}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  )
}
