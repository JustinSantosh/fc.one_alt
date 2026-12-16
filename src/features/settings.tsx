// Settings (admin only): courses, coaches, fees, durations, roles, reports and devices.
import { useState } from 'react'
import { Fingerprint, Pencil, Plus, Trash2 } from 'lucide-react'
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
          <Table head={['Course', 'Coach', 'Fee / month', 'Duration', 'Timings', '']}>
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
          <Table head={['Screen', 'Admin', 'Receptionist', 'Tutor']}>
            {perms.map(([name, ...vals]) => (
              <Row key={name}>
                <td className="font-semibold">{name}</td>
                {vals.map((v, i) => <td key={i}><input type="checkbox" defaultChecked={v} disabled={i === 0} className="size-5 accent-[#111113]" /></td>)}
              </Row>
            ))}
          </Table>
          <div className="mt-3 flex justify-end"><Button variant="primary" onClick={() => toast('Roles updated')}>Save roles</Button></div>
        </div>
      )}

      {tab === 'reports' && (
        <Card className="mt-5 max-w-2xl" title="Who gets the automatic reports">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Admin email"><Input defaultValue="admin@aakargym.in" /></Field>
            <Field label="Copy to"><Input defaultValue="owner@aakargym.in" /></Field>
            <Field label="Daily report time"><TimeInput defaultValue="21:00" /></Field>
            <Field label="Format"><Select><option>Excel (.xlsx)</option><option>PDF</option></Select></Field>
          </div>
          <div className="mt-5 flex justify-end"><Button variant="primary" onClick={() => toast('Report settings saved')}>Save</Button></div>
        </Card>
      )}

      {tab === 'devices' && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {[['FP-01', 'Main entrance', true], ['FP-02', 'Staff room', false]].map(([id, place, on]) => (
            <Card key={id as string} title={`${id} · ${place}`} sub="Biometric fingerprint scanner"
              action={<Badge tone={on ? 'good' : 'bad'}>{on ? 'Online' : 'Offline'}</Badge>}>
              <div className="flex items-center gap-3 text-sm text-mute"><span className="grid size-9 place-items-center rounded-full bg-lime text-black"><Fingerprint size={18} /></span>Last sync {on ? '2 minutes ago' : 'yesterday, 8:14 PM'} · 143 fingerprints saved</div>
              <div className="mt-4 flex gap-2"><Button size="sm" onClick={() => toast('Device synced')}>Sync now</Button><Button size="sm" variant="ghost" onClick={() => toast('Test punch received')}>Test</Button></div>
            </Card>
          ))}
          <Button className="sm:col-span-2" icon={<Plus size={16} />} onClick={() => toast('Searching for devices on the network…')}>Add device</Button>
        </div>
      )}

      {tab === 'gym' && (
        <Card className="mt-5 max-w-2xl" title="Gym details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Gym name"><Input defaultValue="Aakar Gym" /></Field>
            <Field label="Phone"><Input defaultValue="0771 400 1234" /></Field>
            <div className="sm:col-span-2"><Field label="Address"><Input defaultValue="Shankar Nagar Main Road, Raipur, Chhattisgarh" /></Field></div>
            <Field label="Opening hours"><Input defaultValue="5 AM – 10 PM" /></Field>
            <Field label="Weekly holiday"><Select><option>Sunday</option><option>None</option></Select></Field>
            <Field label="GSTIN"><Input defaultValue="22ABCDE1234F1Z5" /></Field>
            <Field label="Floor capacity"><Input defaultValue="120" /></Field>
          </div>
          <div className="mt-5 flex justify-end"><Button variant="primary" onClick={() => toast('Gym details saved')}>Save</Button></div>
        </Card>
      )}
      <CourseModal open={!!modal} onClose={() => setModal(null)} title={modal ?? ''} />
    </>
  )
}
