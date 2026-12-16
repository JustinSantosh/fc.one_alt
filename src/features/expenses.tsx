// Daily expenses ("Inventory" module in the doc): receptionist enters the day's transactions.
import { useState } from 'react'
import { Mail, Plus, Receipt, Wallet } from 'lucide-react'
import { api, inr } from '../services/api'
import { Badge, Button, Card, DateInput, Empty, Field, Input, Modal, PageTitle, ReportPreview, Row, Select, Stat, Table, useToast } from '../components/ui'
import { TODAY } from '../components/pickers'

const cats = ['Equipment', 'Utilities', 'Supplies', 'Maintenance', 'Refreshments', 'Other'] as const

export function ExpenseModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast()
  return (
    <Modal open={open} onClose={onClose} title="Add expense">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category"><Select>{cats.map(c => <option key={c}>{c}</option>)}</Select></Field>
        <Field label="Amount (₹)"><Input defaultValue="850" /></Field>
        <div className="sm:col-span-2"><Field label="Description"><Input defaultValue="Dumbbell rack screws and bolts" /></Field></div>
        <Field label="Paid by"><Select><option>Cash from desk</option><option>UPI</option><option>Card</option></Select></Field>
        <Field label="Bill photo" hint="Optional"><Button className="w-full" icon={<Receipt size={16} />}>Attach bill</Button></Field>
      </div>
      <div className="mt-6 flex justify-end"><Button variant="primary" onClick={() => { toast('Expense added'); onClose() }}>Save expense</Button></div>
    </Modal>
  )
}

export default function Expenses() {
  const toast = useToast()
  const [add, setAdd] = useState(false)
  const [report, setReport] = useState(false)
  const [day, setDay] = useState('2026-12-15')
  const list = api.expenses().filter(e => e.date === day)
  const total = list.reduce((a, e) => a + e.amount, 0)
  const days = [...new Set(api.expenses().map(e => e.date))]

  return (
    <>
      <PageTitle title="Daily expenses" sub="Entered by the front desk, sent to the admin at the end of the day"
        actions={<>
          <Button icon={<Plus size={16} />} onClick={() => setAdd(true)}>Add expense</Button>
          <Button variant="primary" icon={<Mail size={16} />} onClick={() => setReport(true)}>Send end-of-day report</Button>
        </>} />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <Stat icon={<Wallet size={16} />} label="Spent today" value={inr(3849)} sub="4 entries" trend={-12} />
        <Stat icon={<Wallet size={16} />} label="This month" value={inr(39000)} sub="1–15 December" trend={3.4} />
        <Stat icon={<Wallet size={16} />} label="Petty cash left" value={inr(6151)} sub="Of ₹10,000 float" />
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-3"><DateInput pill today aria-label="Day" value={day} onChange={setDay} marks={days} max={TODAY} /><span className="text-xs text-mute">Days with a dot have entries</span></div>
          <Table head={['Time', 'Category', 'Description', 'Added by', 'Amount']} right={[5]}>
            {list.map(e => (
              <Row key={e.id}>
                <td className="text-mute">{e.time}</td>
                <td><Badge>{e.category}</Badge></td>
                <td>{e.description}</td>
                <td className="text-mute">{e.addedBy}</td>
                <td className="font-semibold">{inr(e.amount)}</td>
              </Row>
            ))}
          </Table>
          {list.length === 0 && <Empty>No expenses were entered on this day.</Empty>}
          <p className="mt-2 pr-4 text-right text-sm">Day total <b className="ml-2 text-2xl text-ink">{inr(total)}</b></p>
        </div>
        <Card title="By category" sub="This month">
          {[['Utilities', 14200], ['Refreshments', 9800], ['Maintenance', 7200], ['Equipment', 5400], ['Supplies', 2400]].map(([c, v], i) => (
            <div key={c} className="mb-3">
              <div className="mb-1 flex justify-between text-sm"><span>{c}</span><span className="font-semibold">{inr(v as number)}</span></div>
              <div className="h-2.5 rounded-full bg-panel2"><div className={'h-full rounded-full ' + ['bg-purple', 'bg-orange', 'bg-mint', 'bg-sun', 'bg-lime'][i]} style={{ width: `${((v as number) / 14200) * 100}%` }} /></div>
            </div>
          ))}
        </Card>
      </div>
      <ExpenseModal open={add} onClose={() => setAdd(false)} />
      <Modal open={report} onClose={() => setReport(false)} title="End-of-day expense report" wide>
        <ReportPreview subject="Expense report · 15 Dec 2026" file="expenses_2026-12-15.xlsx"
          head={['Time', 'Category', 'Description', 'Amount (₹)']}
          rows={[...api.expenses().filter(e => e.date === '2026-12-15').map(e => [e.time, e.category, e.description, e.amount]), ['', '', 'Total', 3849]]} />
        <div className="mt-5 flex justify-end gap-2">
          <Button onClick={() => toast('Excel file downloaded')}>Download Excel</Button>
          <Button variant="primary" onClick={() => { toast('Report emailed to admin'); setReport(false) }}>Send email</Button>
        </div>
      </Modal>
    </>
  )
}
