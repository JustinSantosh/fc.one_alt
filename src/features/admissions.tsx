// Admissions module: students, staff, fees and salaries.
import { useState } from 'react'
import { Camera, CreditCard, Fingerprint, Plus, Printer, Receipt, Search, UserPlus, Wallet } from 'lucide-react'
import { api, inr } from '../services/api'
import type { Staff, Student } from '../data/types'
import { Avatar, Badge, Button, Card, Chip, DateInput, Field, Input, Modal, PageTitle, Row, Scanner, Select, Steps, Table, Tabs, Textarea, cx, useToast } from '../components/ui'
import { MONTHS, TODAY, firstWeekday } from '../components/pickers'

export const statusBadge = (s: Student['status']) =>
  s === 'active' ? <Badge tone="good">Active</Badge> : s === 'due' ? <Badge tone="warn">Fees due</Badge> : <Badge tone="bad">Inactive</Badge>

export const fmtDate = (iso: string) => new Date(iso + 'T00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

/* ---------- New admission wizard ---------- */
export function AdmissionWizard({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast()
  const [step, setStep] = useState(0)
  const [course, setCourse] = useState('C1')
  const [plan, setPlan] = useState(3)
  const [scanned, setScanned] = useState(false)
  const c = api.course(course)!
  const close = () => { onClose(); setTimeout(() => { setStep(0); setScanned(false) }, 200) }
  const steps = ['Details', 'Photo', 'Fingerprint', 'Course & fees', 'Done']
  return (
    <Modal open={open} onClose={close} title="New admission" wide>
      <Steps steps={steps} current={step} />
      {step === 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name"><Input placeholder="e.g. Tanvi Mishra" defaultValue="Tanvi Mishra" /></Field>
          <Field label="Date of birth"><DateInput defaultValue="2001-04-18" max={TODAY} /></Field>
          <Field label="Phone"><Input placeholder="10-digit mobile" defaultValue="98273 45678" /></Field>
          <Field label="Email"><Input placeholder="name@email.com" defaultValue="tanvi.m@gmail.com" /></Field>
          <div className="sm:col-span-2"><Field label="Address"><Textarea defaultValue="Plot 12, Avanti Vihar, Raipur" /></Field></div>
          <Field label="Gender"><Select><option>Female</option><option>Male</option><option>Other</option></Select></Field>
          <Field label="Emergency contact"><Input defaultValue="Rakesh Mishra, 98271 00000" /></Field>
          <Field label="Medical notes (optional)"><Input placeholder="Injuries, conditions" /></Field>
          <Field label="ID proof"><Select><option>Aadhaar card</option><option>PAN card</option><option>Driving licence</option></Select></Field>
        </div>
      )}
      {step === 1 && (
        <div className="grid place-items-center gap-4 rounded-[24px] border border-dashed border-zinc-300 bg-panel2 py-10 text-center">
          <Avatar name="Tanvi Mishra" size={110} />
          <p className="text-sm text-zinc-600">Take a photo with the desk camera or upload one.</p>
          <div className="flex gap-2">
            <Button variant="white" icon={<Camera size={16} />}>Take photo</Button>
            <Button icon={<Plus size={16} />}>Upload</Button>
          </div>
        </div>
      )}
      {step === 2 && <Scanner onDone={() => setScanned(true)} label="Ask the student to place their right thumb on the scanner" />}
      {step === 3 && (
        <div className="grid gap-5">
          <Field label="Course">
            <Select value={course} onChange={e => setCourse(e.target.value)}>
              {api.courses().map(c => <option key={c.id} value={c.id}>{c.name} · {inr(c.feeMonthly)}/month</option>)}
            </Select>
          </Field>
          <div>
            <span className="mb-1.5 block text-sm text-zinc-600">Plan</span>
            <div className="flex flex-wrap gap-2">{[1, 3, 6, 12].map(m => <Chip key={m} active={plan === m} onClick={() => setPlan(m)}>{m} month{m > 1 ? 's' : ''}</Chip>)}</div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Batch timing"><Select><option>{c.timings}</option></Select></Field>
            <Field label="Coach"><Input readOnly value={api.staffMember(c.coachId)?.name} /></Field>
            <Field label="Payment mode"><Select><option>UPI</option><option>Cash</option><option>Card</option></Select></Field>
            <Field label="Discount"><Input defaultValue="0" /></Field>
          </div>
          <div className="flex items-center justify-between rounded-2xl bg-panel2 p-4">
            <span className="text-sm text-zinc-600">Total payable</span>
            <span className="text-3xl font-bold text-ink">{inr(c.feeMonthly * plan)}</span>
          </div>
        </div>
      )}
      {step === 4 && (
        <div className="grid place-items-center gap-3 py-6 text-center">
          <Avatar name="Tanvi Mishra" size={84} />
          <h3 className="text-2xl font-semibold">Admission done</h3>
          <p className="text-sm text-mute">Tanvi Mishra · Member ID M113 · {c.name} · {plan} months</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <Button icon={<Printer size={16} />} onClick={() => toast('Receipt sent to printer')}>Print receipt</Button>
            <Button icon={<Receipt size={16} />} onClick={() => toast('Welcome message sent on WhatsApp')}>Send welcome message</Button>
          </div>
        </div>
      )}
      <div className="mt-6 flex justify-between gap-2">
        <Button variant="ghost" onClick={() => (step === 0 ? close() : setStep(step - 1))}>{step === 0 ? 'Cancel' : 'Back'}</Button>
        {step < 4 ? (
          <Button variant="primary" disabled={step === 2 && !scanned} onClick={() => { setStep(step + 1); if (step === 3) toast('Admission saved') }}>
            {step === 3 ? 'Collect fees & admit' : 'Next'}
          </Button>
        ) : <Button variant="primary" onClick={close}>Finish</Button>}
      </div>
    </Modal>
  )
}

/* ---------- Staff onboarding ---------- */
function StaffWizard({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast()
  const [step, setStep] = useState(0)
  const [scanned, setScanned] = useState(false)
  const close = () => { onClose(); setTimeout(() => { setStep(0); setScanned(false) }, 200) }
  return (
    <Modal open={open} onClose={close} title="Add staff member" wide>
      <Steps steps={['Details', 'Fingerprint', 'Salary']} current={step} />
      {step === 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name"><Input defaultValue="Sameer Khan" /></Field>
          <Field label="Role"><Select><option>Tutor</option><option>Receptionist</option><option>Manager</option><option>Cleaner</option></Select></Field>
          <Field label="Phone"><Input defaultValue="98260 55443" /></Field>
          <Field label="Email"><Input defaultValue="sameer@aakargym.in" /></Field>
          <Field label="Courses taught"><Select><option>Strength & Conditioning</option><option>Boxing & Kickboxing</option></Select></Field>
          <Field label="Experience (years)"><Input defaultValue="4" /></Field>
          <div className="sm:col-span-2"><Field label="Address"><Textarea defaultValue="Telibandha, Raipur" /></Field></div>
        </div>
      )}
      {step === 1 && <Scanner onDone={() => setScanned(true)} label="Ask the staff member to place their thumb on the scanner" />}
      {step === 2 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Monthly salary (₹)"><Input defaultValue="24,000" /></Field>
          <Field label="Pay day"><Select><option>1st of every month</option><option>5th of every month</option></Select></Field>
          <Field label="Payment mode"><Select><option>Bank transfer</option><option>Cash</option><option>UPI</option></Select></Field>
          <Field label="Bank account"><Input defaultValue="XXXX XXXX 4521 · SBI" /></Field>
          <Field label="Incentive per student (₹)" hint="Optional"><Input defaultValue="100" /></Field>
          <Field label="Joining date"><DateInput defaultValue="2026-12-16" /></Field>
        </div>
      )}
      <div className="mt-6 flex justify-between">
        <Button variant="ghost" onClick={() => (step === 0 ? close() : setStep(step - 1))}>{step === 0 ? 'Cancel' : 'Back'}</Button>
        <Button variant="primary" disabled={step === 1 && !scanned} onClick={() => (step < 2 ? setStep(step + 1) : (toast('Staff member added'), close()))}>{step < 2 ? 'Next' : 'Save staff member'}</Button>
      </div>
    </Modal>
  )
}

/* ---------- Record payment ---------- */
export function PaymentModal({ open, onClose, name, amount, kind }: { open: boolean; onClose: () => void; name: string; amount: number; kind: 'fee' | 'salary' }) {
  const toast = useToast()
  return (
    <Modal open={open} onClose={onClose} title={kind === 'fee' ? 'Collect fees' : 'Pay salary'}>
      <div className="mb-5 flex items-center gap-3 rounded-2xl bg-panel2 p-3">
        <Avatar name={name} /><div><p className="font-semibold">{name}</p><p className="text-sm text-mute">{kind === 'fee' ? 'Fees due' : 'December salary'}: {inr(amount)}</p></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Amount (₹)"><Input defaultValue={amount.toLocaleString('en-IN')} /></Field>
        <Field label="Mode"><Select><option>UPI</option><option>Cash</option><option>Card</option><option>Bank transfer</option></Select></Field>
        <Field label="Date"><DateInput defaultValue="2026-12-15" max={TODAY} /></Field>
        <Field label="Reference no."><Input placeholder="Optional" /></Field>
      </div>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        {kind === 'fee' && <Button icon={<CreditCard size={16} />} onClick={() => { toast('Payment link sent to ' + name); onClose() }}>Send payment link</Button>}
        <Button variant="primary" onClick={() => { toast(kind === 'fee' ? 'Payment recorded, receipt ready' : 'Salary marked as paid'); onClose() }}>{kind === 'fee' ? 'Record payment' : 'Mark as paid'}</Button>
      </div>
    </Modal>
  )
}

/* ---------- Profiles ---------- */
function StudentProfile({ s, onClose }: { s: Student | null; onClose: () => void }) {
  const toast = useToast()
  const [pay, setPay] = useState(false)
  if (!s) return null
  const c = api.course(s.courseId)!
  const grid = api.attendanceMonth(s.id)
  const pays = api.payments().filter(p => p.personId === s.id)
  return (
    <Modal open onClose={onClose} title="Student profile" wide>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar name={s.name} size={72} />
        <div className="flex-1">
          <h3 className="text-2xl font-semibold">{s.name}</h3>
          <p className="text-sm text-mute">{s.id} · {s.email} · {s.phone}</p>
          <div className="mt-2 flex flex-wrap gap-2">{statusBadge(s.status)}<Badge tone={s.fingerprint ? 'good' : 'bad'}><Fingerprint size={12} />{s.fingerprint ? 'Fingerprint saved' : 'No fingerprint'}</Badge></div>
        </div>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Info label="Course" value={c.name} /><Info label="Coach" value={api.staffMember(c.coachId)!.name} /><Info label="Valid till" value={fmtDate(s.expiresOn)} />
        <Info label="Joined" value={fmtDate(s.joinedOn)} /><Info label="Fees due" value={inr(s.feesDue)} accent={s.feesDue > 0} /><Info label="Address" value={s.address} />
      </div>
      <h4 className="mb-2 mt-6 font-semibold">December attendance</h4>
      <MonthStrip grid={grid} />
      <h4 className="mb-2 mt-6 font-semibold">Payments</h4>
      {pays.length ? pays.map(p => <p key={p.id} className="flex justify-between border-b border-line py-2 text-sm"><span>{fmtDate(p.date)} · {p.mode} · {p.note}</span><span className="font-semibold">{inr(p.amount)}</span></p>) : <p className="text-sm text-mute">No payments recorded in this period.</p>}
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <Button onClick={() => toast('Fingerprint scanner ready')} icon={<Fingerprint size={16} />}>Re-scan fingerprint</Button>
        <Button onClick={() => toast('Membership renewed for 3 months')}>Renew</Button>
        <Button variant="primary" icon={<Wallet size={16} />} onClick={() => setPay(true)}>Collect fees</Button>
      </div>
      <PaymentModal open={pay} onClose={() => setPay(false)} name={s.name} amount={s.feesDue || c.feeMonthly} kind="fee" />
    </Modal>
  )
}

function StaffProfile({ m, onClose }: { m: Staff | null; onClose: () => void }) {
  const [pay, setPay] = useState(false)
  if (!m) return null
  return (
    <Modal open onClose={onClose} title="Staff profile" wide>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar name={m.name} size={72} />
        <div className="flex-1">
          <h3 className="text-2xl font-semibold">{m.name}</h3>
          <p className="text-sm text-mute">{m.role} · {m.email} · {m.phone}</p>
          <div className="mt-2 flex flex-wrap gap-2">{m.skills.map(s => <Badge key={s}>{s}</Badge>)}</div>
        </div>
        <ScoreRing score={m.score} />
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Info label="Monthly salary" value={inr(m.salary)} /><Info label="Experience" value={m.experienceYears + ' years'} /><Info label="Joined" value={fmtDate(m.joinedOn)} />
      </div>
      <h4 className="mb-2 mt-6 font-semibold">December attendance</h4>
      <MonthStrip grid={api.attendanceMonth(m.id)} />
      <div className="mt-6 flex justify-end gap-2"><Button variant="primary" icon={<Wallet size={16} />} onClick={() => setPay(true)}>Pay salary</Button></div>
      <PaymentModal open={pay} onClose={() => setPay(false)} name={m.name} amount={m.salary} kind="salary" />
    </Modal>
  )
}

export function ScoreRing({ score, size = 76 }: { score: number; size?: number }) {
  const color = score >= 85 ? '#a8e03a' : score >= 70 ? '#f2cf3a' : '#ff9a5c'
  return (
    <div className="grid place-items-center rounded-full" style={{ width: size, height: size, background: `conic-gradient(${color} ${score * 3.6}deg, #ececef 0)` }}>
      <div className="grid place-items-center rounded-full bg-panel" style={{ width: size - 12, height: size - 12 }}>
        <span className="text-lg font-bold leading-none">{score}<span className="block text-center text-[10px] font-medium text-mute">/100</span></span>
      </div>
    </div>
  )
}

const Info = ({ label, value, accent }: { label: string; value: string; accent?: boolean }) => (
  <div className="rounded-2xl bg-panel2 p-3"><p className="text-xs text-mute">{label}</p><p className={accent ? 'font-semibold text-warn' : 'font-semibold'}>{value}</p></div>
)

// Attendance for one month, laid out as a real calendar (Monday first).
export function MonthStrip({ grid, ym = '2026-12', compact, fill }: { grid: string[]; ym?: string; compact?: boolean; fill?: boolean }) {
  const tone: Record<string, string> = { P: 'bg-lime text-black', L: 'bg-sun text-black', A: 'bg-rose text-black', '-': 'bg-panel2 text-mute', '': 'border border-line text-mute' }
  const name: Record<string, string> = { P: 'Present', L: 'Late', A: 'Absent', '-': 'Holiday', '': 'Upcoming' }
  const [y, m] = ym.split('-').map(Number)
  const lead = firstWeekday(y, m - 1)
  return (
    <div className={compact || fill ? '' : 'max-w-3xl'}>
      <div className={cx('grid grid-cols-7 gap-1.5', !compact && 'sm:gap-2')}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(w => <span key={w} className="pb-1 text-center text-xs font-semibold text-mute">{w}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={'b' + i} />)}
        {grid.map((g, i) => (
          <span key={i} title={`${i + 1} ${MONTHS[m - 1]}: ${name[g]}`}
            className={cx('relative grid place-items-center rounded-2xl text-sm font-semibold', compact ? 'h-10' : 'h-12 sm:h-14', tone[g], `${ym}-${String(i + 1).padStart(2, '0')}` === TODAY && 'ring-2 ring-ink ring-offset-2 ring-offset-panel')}>
            {i + 1}
          </span>
        ))}
      </div>
      <p className="mt-3 flex flex-wrap gap-2 text-xs">
        {[['bg-lime', 'Present'], ['bg-sun', 'Late'], ['bg-rose', 'Absent'], ['bg-panel2 ring-1 ring-line', 'Holiday (Sunday)'], ['bg-panel border border-line', 'Upcoming']].map(([c, l]) => (
          <span key={l} className="flex items-center gap-1.5 rounded-full bg-panel2 py-1 pl-1 pr-2.5"><span className={'size-4 rounded-full ' + c} />{l}</span>
        ))}
      </p>
    </div>
  )
}

/* ---------- Page ---------- */
export default function Admissions() {
  const [tab, setTab] = useState<'students' | 'staff' | 'fees' | 'salaries'>('students')
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<'all' | Student['status']>('all')
  const [wizard, setWizard] = useState(false)
  const [staffWiz, setStaffWiz] = useState(false)
  const [student, setStudent] = useState<Student | null>(null)
  const [member, setMember] = useState<Staff | null>(null)
  const [pay, setPay] = useState<{ name: string; amount: number; kind: 'fee' | 'salary' } | null>(null)
  const toast = useToast()

  const list = api.students().filter(s => (filter === 'all' || s.status === filter) && s.name.toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <PageTitle title="Admissions" sub="Students, staff, fees and salaries"
        actions={<>
          <Button icon={<UserPlus size={16} />} onClick={() => setStaffWiz(true)}>Add staff</Button>
          <Button variant="primary" icon={<Plus size={16} />} onClick={() => setWizard(true)}>New admission</Button>
        </>} />
      <Tabs value={tab} onChange={setTab} items={[{ id: 'students', label: 'Students' }, { id: 'staff', label: 'Staff' }, { id: 'fees', label: 'Fees' }, { id: 'salaries', label: 'Salaries' }]} />

      {tab === 'students' && (
        <div className="mt-5">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <div className="relative w-full max-w-xs"><Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mute" /><Input className="!h-11 !rounded-full !bg-panel pl-10" placeholder="Search students" value={q} onChange={e => setQ(e.target.value)} /></div>
            {(['all', 'active', 'due', 'inactive'] as const).map(f => <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>{f === 'all' ? 'All' : f === 'due' ? 'Fees due' : f[0].toUpperCase() + f.slice(1)}</Chip>)}
          </div>
          <Table head={['Student', 'Course', 'Valid till', 'Status', 'Fingerprint', 'Phone', 'Last visit']}>
            {list.map(s => (
              <Row key={s.id} onClick={() => setStudent(s)}>
                <td><div className="flex items-center gap-3"><Avatar name={s.name} /><div><p className="font-semibold">{s.name}</p><p className="text-xs text-mute">{s.email}</p></div></div></td>
                <td>{api.course(s.courseId)?.name}</td>
                <td>{fmtDate(s.expiresOn)}</td>
                <td>{statusBadge(s.status)}</td>
                <td>{s.fingerprint ? <Fingerprint size={18} className="text-good" /> : <Fingerprint size={18} className="text-bad" />}</td>
                <td>{s.phone}</td>
                <td>{s.lastVisit}</td>
              </Row>
            ))}
          </Table>
        </div>
      )}

      {tab === 'staff' && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {api.staff().map(m => (
            <button key={m.id} onClick={() => setMember(m)} className="card p-5 text-left hover:shadow-lg transition cursor-pointer">
              <div className="flex items-start gap-3">
                <Avatar name={m.name} size={52} />
                <div className="flex-1"><p className="text-lg font-semibold">{m.name}</p><p className="text-sm text-mute">{m.role}</p></div>
                <ScoreRing score={m.score} size={56} />
              </div>
              <div className="mt-4 flex gap-6 text-sm"><span><b className="text-lg">{m.experienceYears}+</b> <span className="text-mute">years</span></span><span><b className="text-lg">{inr(m.salary)}</b> <span className="text-mute">/ month</span></span></div>
              <div className="mt-3 flex flex-wrap gap-1.5">{m.skills.map(s => <Badge key={s}>{s}</Badge>)}</div>
            </button>
          ))}
        </div>
      )}

      {tab === 'fees' && (
        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          <Card title="Collected this month" sub="1–15 December"><p className="text-4xl font-bold text-ink">{inr(141000)}</p></Card>
          <Card title="Pending" sub="4 students"><p className="text-4xl font-bold text-warn">{inr(7400)}</p></Card>
          <Card title="Overdue" sub="2 inactive members"><p className="text-4xl font-bold text-bad">{inr(4800)}</p></Card>
          <div className="lg:col-span-3">
            <Table head={['Student', 'Course', 'Due on', 'Amount', 'Status', '']} right={[6]}>
              {api.students().filter(s => s.feesDue > 0).map(s => (
                <Row key={s.id}>
                  <td><div className="flex items-center gap-3"><Avatar name={s.name} size={34} />{s.name}</div></td>
                  <td>{api.course(s.courseId)?.name}</td>
                  <td>{fmtDate(s.expiresOn)}</td>
                  <td className="font-semibold">{inr(s.feesDue)}</td>
                  <td>{statusBadge(s.status)}</td>
                  <td className="text-right"><div className="flex justify-end gap-2">
                    <Button size="sm" onClick={() => toast('Reminder sent to ' + s.name)}>Remind</Button>
                    <Button size="sm" variant="primary" onClick={() => setPay({ name: s.name, amount: s.feesDue, kind: 'fee' })}>Collect</Button>
                  </div></td>
                </Row>
              ))}
            </Table>
          </div>
        </div>
      )}

      {tab === 'salaries' && (
        <div className="mt-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-mute">December 2026 salary sheet · total {inr(api.staff().reduce((a, m) => a + m.salary, 0))}</p>
            <Button onClick={() => toast('Salary sheet downloaded')}>Download salary sheet</Button>
          </div>
          <Table head={['Staff', 'Role', 'Days present', 'Salary', 'Status', '']} right={[6]}>
            {api.staff().map((m, i) => (
              <Row key={m.id}>
                <td><div className="flex items-center gap-3"><Avatar name={m.name} size={34} />{m.name}</div></td>
                <td>{m.role}</td>
                <td>{12 - (i % 3)} / 13</td>
                <td className="font-semibold">{inr(m.salary)}</td>
                <td>{i < 2 ? <Badge tone="good">Paid</Badge> : <Badge tone="warn">Pending</Badge>}</td>
                <td className="text-right">{i >= 2 && <Button size="sm" variant="primary" onClick={() => setPay({ name: m.name, amount: m.salary, kind: 'salary' })}>Pay</Button>}</td>
              </Row>
            ))}
          </Table>
        </div>
      )}

      <AdmissionWizard open={wizard} onClose={() => setWizard(false)} />
      <StaffWizard open={staffWiz} onClose={() => setStaffWiz(false)} />
      <StudentProfile s={student} onClose={() => setStudent(null)} />
      <StaffProfile m={member} onClose={() => setMember(null)} />
      {pay && <PaymentModal open onClose={() => setPay(null)} {...pay} />}
    </>
  )
}
