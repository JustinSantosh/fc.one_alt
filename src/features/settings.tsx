// Settings (admin only): courses, coaches, fees, durations, roles, reports and devices.
import { useState } from 'react'
import { Dumbbell, Fingerprint, Mail, Pencil, Plus, Trash2 } from 'lucide-react'
import { api, inr } from '../services/api'
import { Avatar, Badge, Button, Card, Field, Input, Modal, PageTitle, Row, Select, Table, TimeInput, Tabs, accent, cx, useToast } from '../components/ui'

function CourseModal({ open, onClose, title }: { open: boolean; onClose: () => void; title: string }) {
  const toast = useToast()
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Field label="Course name"><Input defaultValue="CrossFit" /></Field></div>
        <Field label="Coach"><Select>{api.tutors().map(t => <option key={t.id}>{t.name}</option>)}</Select></Field>
        <Field label="Monthly fee (₹)"><Input defaultValue="2,000" /></Field>
        <Field label="Duration"><Select><option>1 month</option><option>3 months</option><option>6 months</option><option>12 months</option></Select></Field>
        <Field label="Max students per batch"><Input defaultValue="20" /></Field>
        <Field label="Batch timings"><Input defaultValue="6–7 AM, 7–8 PM" /></Field>
        <Field label="Days"><Select><option>Mon–Sat</option><option>Mon, Wed, Fri</option><option>Tue, Thu, Sat</option></Select></Field>
      </div>
      <div className="mt-6 flex justify-end"><Button variant="primary" onClick={() => { toast('Course saved. It now appears in the admission form.'); onClose() }}>Save course</Button></div>
    </Modal>
  )
}

const perms = [
  ['Admissions', true, true, false], ['Collect fees', true, true, false], ['Pay salaries', true, false, false],
  ['Attendance', true, true, true], ['Daily expenses', true, true, false], ['Performance review', true, true, true],
  ['Reports', true, false, false], ['Settings', true, false, false],
] as const

export default function Settings() {
  const toast = useToast()
  const [tab, setTab] = useState<'courses' | 'roles' | 'reports' | 'devices' | 'gym'>('courses')
  const [modal, setModal] = useState<string | null>(null)
  return (
    <>
      <PageTitle title="Settings" sub="Changes here show up across the app straight away" />
      <Tabs value={tab} onChange={setTab} items={[{ id: 'courses', label: 'Courses & fees' }, { id: 'roles', label: 'Staff roles' }, { id: 'reports', label: 'Report emails' }, { id: 'devices', label: 'Fingerprint devices' }, { id: 'gym', label: 'Gym details' }]} />

      {tab === 'courses' && (
        <div className="mt-5">
          <div className="mb-2 flex justify-end"><Button variant="primary" icon={<Plus size={16} />} onClick={() => setModal('Add course')}>Add course</Button></div>
          <Table head={['Course', 'Coach', 'Fee / month', 'Duration', 'Timings', '']} right={[6]}>
            {api.courses().map(c => (
              <Row key={c.id}>
                <td><div className="flex items-center gap-3"><span className={cx('size-3 rounded-full', accent[c.color])} /><span className="font-semibold">{c.name}</span></div></td>
                <td><div className="flex items-center gap-2"><Avatar name={api.staffMember(c.coachId)!.name} size={28} />{api.staffMember(c.coachId)!.name}</div></td>
                <td className="font-semibold">{inr(c.feeMonthly)}</td>
                <td>{c.durationMonths} month{c.durationMonths > 1 ? 's' : ''}</td>
                <td className="text-mute">{c.timings}</td>
                <td><div className="flex justify-end gap-1">
                  <button aria-label="Edit" onClick={() => setModal('Edit course')} className="grid size-9 place-items-center rounded-lg hover:bg-panel2 cursor-pointer"><Pencil size={16} /></button>
                  <button aria-label="Remove" onClick={() => toast('Course archived')} className="grid size-9 place-items-center rounded-lg text-bad hover:bg-panel2 cursor-pointer"><Trash2 size={16} /></button>
                </div></td>
              </Row>
            ))}
          </Table>
        </div>
      )}

      {tab === 'roles' && (
        <div className="mt-5">
          <Table head={['Screen', 'Admin', 'Receptionist', 'Tutor']} center={[2, 3, 4]}>
            {perms.map(([name, ...vals]) => (
              <Row key={name}>
                <td className="font-semibold">{name}</td>
                {vals.map((v, i) => <td key={i}><Toggle defaultOn={!!v} locked={i === 0} label={`${name}: ${['Admin', 'Receptionist', 'Tutor'][i]}`} /></td>)}
              </Row>
            ))}
          </Table>
          <div className="mt-3 flex justify-end"><Button variant="primary" onClick={() => toast('Roles updated')}>Save roles</Button></div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Card title="Who gets the automatic reports" sub="Every report below goes to these addresses">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Admin email"><Input defaultValue="admin@aakargym.in" /></Field>
              <Field label="Copy to"><Input defaultValue="owner@aakargym.in" /></Field>
              <Field label="Daily report time"><TimeInput defaultValue="21:00" /></Field>
              <Field label="Format"><Select><option>Excel (.xlsx)</option><option>PDF</option></Select></Field>
              <Field label="Monthly reports go out on"><Select><option>1st of every month</option><option>Last day of the month</option></Select></Field>
              <Field label="Also send on WhatsApp"><Select><option>No</option><option>Yes, to the admin</option></Select></Field>
            </div>
            <div className="mt-5 flex justify-end"><Button variant="primary" onClick={() => toast('Report settings saved')}>Save</Button></div>
          </Card>
          <Card title="Reports that are sent automatically" sub="Switch off any you don't want by email">
            <div className="grid gap-2">
              {[['Daily attendance', 'Every night at 9 PM'], ['Daily expenses', 'Every night at 9 PM'], ['Fees collection', 'Every Monday morning'], ['Monthly attendance', '1st of every month'], ['Salary sheet', '1st of every month'], ['Staff performance', 'End of every month']].map(([n, w], i) => (
                <div key={n} className="flex items-center gap-3 rounded-[18px] bg-panel2 p-3">
                  <span className="grid size-10 place-items-center rounded-full bg-panel"><Mail size={16} /></span>
                  <div className="flex-1"><p className="text-sm font-semibold">{n}</p><p className="text-xs text-mute">{w}</p></div>
                  <Toggle defaultOn={i !== 5} label={n} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'devices' && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[['FP-01', 'Main entrance', true], ['FP-02', 'Staff room', false]].map(([id, place, on]) => (
            <Card key={id as string} title={`${id} · ${place}`} sub="Biometric fingerprint scanner"
              action={<Badge tone={on ? 'good' : 'bad'}>{on ? 'Online' : 'Offline'}</Badge>}>
              <div className="flex items-center gap-3 text-sm text-mute"><span className="grid size-9 place-items-center rounded-full bg-lime text-black"><Fingerprint size={18} /></span>Last sync {on ? '2 minutes ago' : 'yesterday, 8:14 PM'} · 143 fingerprints saved</div>
              <div className="mt-4 flex gap-2"><Button size="sm" onClick={() => toast('Device synced')}>Sync now</Button><Button size="sm" variant="ghost" onClick={() => toast('Test punch received')}>Test</Button></div>
            </Card>
          ))}
          <button onClick={() => toast('Searching for devices on the network…')} className="flex min-h-32 items-center justify-center gap-2 rounded-[28px] border-2 border-dashed border-mute/40 text-sm font-medium text-ink transition hover:bg-panel sm:col-span-2 xl:col-span-1"><Plus size={16} />Add device</button>
        </div>
      )}

      {tab === 'gym' && (
        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Card title="Gym details" sub="Shown on receipts, reports and WhatsApp messages">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Gym name"><Input defaultValue="Aakar Gym" /></Field>
              <Field label="Phone"><Input defaultValue="0771 400 1234" /></Field>
              <Field label="Email"><Input defaultValue="hello@aakargym.in" /></Field>
              <div className="sm:col-span-2 lg:col-span-3"><Field label="Address"><Input defaultValue="Shankar Nagar Main Road, Raipur, Chhattisgarh" /></Field></div>
              <Field label="Opens at"><TimeInput defaultValue="05:00" /></Field>
              <Field label="Closes at"><TimeInput defaultValue="22:00" /></Field>
              <Field label="Weekly holiday"><Select><option>Sunday</option><option>Monday</option><option>None</option></Select></Field>
              <Field label="GSTIN"><Input defaultValue="22ABCDE1234F1Z5" /></Field>
              <Field label="Floor capacity"><Input defaultValue="120" /></Field>
              <Field label="Currency"><Select><option>Indian rupee (₹)</option></Select></Field>
            </div>
            <div className="mt-5 flex justify-end"><Button variant="primary" onClick={() => toast('Gym details saved')}>Save</Button></div>
          </Card>
          <Card title="How it looks on a receipt">
            <div className="rounded-[22px] bg-panel2 p-5">
              <div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-full bg-black text-lime"><Dumbbell size={22} /></span><div><p className="font-bold">Aakar Gym</p><p className="text-xs text-mute">Shankar Nagar Main Road, Raipur</p></div></div>
              <div className="mt-4 grid gap-2 text-sm">
                {[['Phone', '0771 400 1234'], ['Open', '5:00 AM – 10:00 PM'], ['Closed', 'Sundays'], ['GSTIN', '22ABCDE1234F1Z5']].map(([k, v]) => <p key={k} className="flex justify-between gap-3"><span className="text-mute">{k}</span><b className="text-right">{v}</b></p>)}
              </div>
              <div className="mt-4 flex items-center justify-between rounded-[18px] bg-panel p-3 text-sm"><span>Floor capacity</span><b className="rounded-full bg-lime px-2.5 py-0.5 text-black">120 people</b></div>
            </div>
          </Card>
        </div>
      )}
      <CourseModal open={!!modal} onClose={() => setModal(null)} title={modal ?? ''} />
    </>
  )
}

// Small on/off switch used for permissions and report emails.
function Toggle({ defaultOn, locked, label }: { defaultOn: boolean; locked?: boolean; label: string }) {
  const [on, setOn] = useState(defaultOn)
  return (
    <button role="switch" aria-checked={on} aria-label={label} disabled={locked} onClick={() => setOn(!on)} title={locked ? 'Admins always have access' : undefined}
      className={cx('relative h-7 w-12 shrink-0 rounded-full transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60', on ? 'bg-ink' : 'bg-zinc-300')}>
      <span className={cx('absolute top-1 size-5 rounded-full transition-all', on ? 'left-6 bg-lime' : 'left-1 bg-panel')} />
    </button>
  )
}
