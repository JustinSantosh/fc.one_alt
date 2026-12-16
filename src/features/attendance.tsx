// Attendance module: fingerprint check-ins, manual marking, daily email report and monthly view.
import { useState } from 'react'
import { CalendarDays, Fingerprint, Mail, PenLine, RefreshCw } from 'lucide-react'
import { api } from '../services/api'
import type { AttendanceEntry } from '../data/types'
import { Avatar, Badge, Button, Chip, Field, Modal, MonthInput, PageTitle, ReportPreview, Row, Select, Stat, Table, Tabs, TimeInput, useToast } from '../components/ui'
import { MonthStrip } from './admissions'
import { roleUser, useApp } from '../lib/app'

export const attBadge = (s: AttendanceEntry['status']) =>
  ({ present: <Badge tone="good">Present</Badge>, late: <Badge tone="warn">Late</Badge>, absent: <Badge tone="bad">Absent</Badge>, manual: <Badge tone="info">Manual</Badge> })[s]

export function MarkModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast()
  return (
    <Modal open={open} onClose={onClose} title="Mark attendance manually">
      <p className="mb-4 text-sm text-mute">Use this when the fingerprint scan fails. Manual entries are flagged for the admin.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Person"><Select>{[...api.students(), ...api.staff()].map(p => <option key={p.id}>{p.name}</option>)}</Select></Field>
        <Field label="Status"><Select><option>Present</option><option>Late</option><option>Absent</option></Select></Field>
        <Field label="Check-in time"><TimeInput defaultValue="07:05" /></Field>
        <Field label="Check-out time"><TimeInput /></Field>
        <div className="sm:col-span-2"><Field label="Reason"><Select><option>Fingerprint not recognised</option><option>Scanner offline</option><option>Forgot to scan</option></Select></Field></div>
      </div>
      <div className="mt-6 flex justify-end"><Button variant="primary" onClick={() => { toast('Attendance marked'); onClose() }}>Save</Button></div>
    </Modal>
  )
}

export default function Attendance() {
  const { role } = useApp()
  const toast = useToast()
  const [tab, setTab] = useState<'today' | 'log' | 'monthly'>('today')
  const [who, setWho] = useState<'student' | 'staff'>('student')
  const [mark, setMark] = useState(false)
  const [report, setReport] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [person, setPerson] = useState('M101')
  const [ym, setYm] = useState('2026-12')

  const all = api.attendanceToday()
  const rows = all.filter(a => a.kind === who)
  const present = (k: string) => all.filter(a => a.kind === k && a.status !== 'absent').length
  const total = (k: string) => all.filter(a => a.kind === k).length

  const sync = () => { setSyncing(true); setTimeout(() => { setSyncing(false); toast('62 new punches synced from the fingerprint device') }, 1200) }

  if (role === 'tutor') {
    const me = roleUser.tutor.staffId!
    return (
      <>
        <PageTitle title="My attendance" sub="From the fingerprint machine" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat icon={<Fingerprint size={16} />} label="Today" value="05:48" sub="Checked in" />
          <Stat icon={<CalendarDays size={16} />} label="This month" value="12 / 13" sub="Days present" trend={2} />
          <Stat icon={<CalendarDays size={16} />} label="Late days" value="1" sub="This month" />
        </div>
        <div className="card mt-5 p-5"><h3 className="mb-3 font-semibold">December</h3><MonthStrip grid={api.attendanceMonth(me)} /></div>
      </>
    )
  }

  return (
    <>
      <PageTitle title="Attendance" sub="Tuesday, 15 December 2026 · fingerprint device online"
        actions={<>
          <Button icon={<RefreshCw size={16} className={syncing ? 'animate-spin' : ''} />} onClick={sync}>{syncing ? 'Syncing…' : 'Sync device'}</Button>
          <Button icon={<PenLine size={16} />} onClick={() => setMark(true)}>Mark manually</Button>
          <Button variant="primary" icon={<Mail size={16} />} onClick={() => setReport(true)}>Send daily report</Button>
        </>} />

      <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={<Fingerprint size={16} />} label="Students present" value={`${present('student')} / ${total('student')}`} sub="Today" trend={4.2} />
        <Stat icon={<Fingerprint size={16} />} label="Staff present" value={`${present('staff')} / ${total('staff')}`} sub="Today" trend={-1.3} />
        <Stat icon={<PenLine size={16} />} label="Manual entries" value={String(all.filter(a => a.source === 'manual').length)} sub="Need admin check" />
        <Stat icon={<CalendarDays size={16} />} label="Monthly average" value="81%" sub="December so far" trend={2.6} />
      </div>

      <Tabs value={tab} onChange={setTab} items={[{ id: 'today', label: 'Today' }, { id: 'log', label: 'Device log' }, { id: 'monthly', label: 'Monthly' }]} />

      {tab === 'today' && (
        <div className="mt-4">
          <div className="mb-1 flex gap-2"><Chip active={who === 'student'} onClick={() => setWho('student')}>Students</Chip><Chip active={who === 'staff'} onClick={() => setWho('staff')}>Staff</Chip></div>
          <Table head={['Name', 'Check in', 'Check out', 'Source', 'Status']}>
            {rows.map(a => (
              <Row key={a.personId}>
                <td><div className="flex items-center gap-3"><Avatar name={api.personName(a.personId)} size={34} /><span className="font-semibold">{api.personName(a.personId)}</span></div></td>
                <td>{a.checkIn ?? '–'}</td><td>{a.checkOut ?? '–'}</td>
                <td className="text-mute">{a.source === 'fingerprint' ? 'Fingerprint' : 'Manual'}</td>
                <td>{attBadge(a.status)}</td>
              </Row>
            ))}
          </Table>
        </div>
      )}

      {tab === 'log' && (
        <div className="mt-4">
          <p className="mb-2 text-sm text-mute">Raw punches from the fingerprint machine. Daily attendance is calculated from this log.</p>
          <Table head={['Time', 'Device ID', 'Name', 'Punch', 'Verified by']}>
            {all.filter(a => a.checkIn).flatMap(a => [
              { t: a.checkIn!, p: 'In', a }, ...(a.checkOut ? [{ t: a.checkOut, p: 'Out', a }] : []),
            ]).sort((x, y) => x.t.localeCompare(y.t)).map((r, i) => (
              <Row key={i}>
                <td className="font-mono">{r.t}:{String((i * 17) % 60).padStart(2, '0')}</td>
                <td className="text-mute">FP-0{(i % 2) + 1}</td>
                <td>{api.personName(r.a.personId)}</td>
                <td>{r.p}</td>
                <td>{r.a.source === 'manual' ? 'Receptionist' : 'Thumb'}</td>
              </Row>
            ))}
          </Table>
        </div>
      )}

      {tab === 'monthly' && (
        <div className="mt-4 card p-5">
          <div className="mb-4 flex flex-wrap items-end gap-3">
            <div className="w-full sm:w-64"><Field label="Person"><Select value={person} onChange={e => setPerson(e.target.value)}>{[...api.students(), ...api.staff()].map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</Select></Field></div>
            <div className="w-full sm:w-56"><Field label="Month"><MonthInput value={ym} onChange={setYm} /></Field></div>
            <Button onClick={() => toast('Monthly report sent to admin')}>Send monthly report</Button>
          </div>
          <MonthStrip grid={api.attendanceMonth(person, ym)} ym={ym} />
          <p className="mt-4 text-sm text-mute">Staff monthly attendance feeds into their performance score.</p>
        </div>
      )}

      <MarkModal open={mark} onClose={() => setMark(false)} />
      <Modal open={report} onClose={() => setReport(false)} title="Daily attendance report" wide>
        <ReportPreview subject="Attendance report · 15 Dec 2026" file="attendance_2026-12-15.xlsx"
          head={['Name', 'Type', 'In', 'Out', 'Status']}
          rows={all.map(a => [api.personName(a.personId), a.kind === 'student' ? 'Student' : 'Staff', a.checkIn ?? '-', a.checkOut ?? '-', a.status])} />
        <div className="mt-5 flex justify-end gap-2">
          <Button onClick={() => toast('Excel file downloaded')}>Download Excel</Button>
          <Button variant="primary" onClick={() => { toast('Report emailed to admin'); setReport(false) }}>Send email</Button>
        </div>
        <p className="mt-3 text-xs text-mute">In the full app this goes out automatically every night at 9 PM.</p>
      </Modal>
    </>
  )
}
