// Reports hub: every report the doc mentions, with download / email buttons.
import { CalendarCheck, Download, FileSpreadsheet, Mail, ReceiptIndianRupee, Star, Users, Wallet } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button, Card, Chip, PageTitle, useToast } from '../components/ui'
import { FinanceChart } from './dashboard'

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
  return (
    <>
      <PageTitle title="Reports" sub="Download any report as Excel or email it to the admin" />
      <div className="mb-5 flex flex-wrap gap-2"><Chip>Today</Chip><Chip>This week</Chip><Chip active>This month</Chip><Chip>Custom range</Chip></div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card title="Fees and expenses" sub="Last 6 months, in ₹ thousand"><FinanceChart /></Card>
        <div className="grid gap-3">
          {reports.map(r => (
            <div key={r.title} className="card flex flex-wrap items-center gap-3 p-4">
              <span className="grid size-10 place-items-center rounded-xl bg-panel2 border border-line text-lime">{r.icon}</span>
              <div className="flex-1"><p className="font-semibold">{r.title}</p><p className="text-xs text-mute">{r.sub} · {r.freq}</p></div>
              <div className="flex gap-2">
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
