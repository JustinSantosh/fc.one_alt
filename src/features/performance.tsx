// Performance review: monthly 0-100 score per staff member from receptionist + student ratings + attendance.
import { useState } from 'react'
import { ClipboardEdit, Mail, Star } from 'lucide-react'
import { api } from '../services/api'
import { Avatar, Badge, Button, Card, Field, MonthInput, Modal, PageTitle, Select, Textarea, cx, useToast } from '../components/ui'
import { ScoreRing } from './admissions'
import { roleUser, useApp } from '../lib/app'

function ReviewForm({ open, onClose, by }: { open: boolean; onClose: () => void; by: 'Receptionist' | 'Students' }) {
  const toast = useToast()
  const qs = by === 'Receptionist'
    ? ['Comes on time for batches', 'Follows gym rules', 'Keeps equipment and area tidy', 'Handles members politely']
    : ['Explains exercises clearly', 'Gives personal attention', 'I can see my progress', 'Is friendly and motivating']
  const [vals, setVals] = useState<number[]>(qs.map(() => 4))
  return (
    <Modal open={open} onClose={onClose} title={by === 'Receptionist' ? 'Review by front desk' : 'Student feedback form'} wide>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Tutor"><Select>{api.tutors().map(t => <option key={t.id}>{t.name}</option>)}</Select></Field>
        <Field label="Month"><MonthInput /></Field>
      </div>
      <div className="mt-5 grid gap-3">
        {qs.map((q, i) => (
          <div key={q} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-panel2 p-3">
            <span className="text-sm">{q}</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} aria-label={`${n} stars`} onClick={() => setVals(v => v.map((x, j) => (j === i ? n : x)))} className="cursor-pointer p-1">
                  <Star size={22} className={n <= vals[i] ? 'fill-[#f5b400] text-[#f5b400]' : 'text-zinc-300'} />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4"><Field label="Comments"><Textarea placeholder="Anything the admin should know" /></Field></div>
      <div className="mt-6 flex justify-end"><Button variant="primary" onClick={() => { toast('Review submitted'); onClose() }}>Submit review</Button></div>
    </Modal>
  )
}

export default function Performance() {
  const { role } = useApp()
  const toast = useToast()
  const tutors = api.staff()
  const [sel, setSel] = useState(role === 'tutor' ? roleUser.tutor.staffId! : 'T1')
  const [form, setForm] = useState<null | 'Receptionist' | 'Students'>(null)
  const m = api.staffMember(sel)!
  const r = api.review(sel)!

  return (
    <>
      <PageTitle title={role === 'tutor' ? 'My performance' : 'Performance review'} sub="Monthly score out of 100 · November 2026"
        actions={role !== 'tutor' && <>
          <Button icon={<ClipboardEdit size={16} />} onClick={() => setForm('Students')}>Student feedback form</Button>
          <Button icon={<ClipboardEdit size={16} />} onClick={() => setForm('Receptionist')}>Front desk review</Button>
          {role === 'admin' && <Button variant="primary" icon={<Mail size={16} />} onClick={() => toast('Monthly reviews sent to administration')}>Send monthly reports</Button>}
        </>} />

      {role !== 'tutor' && (
        <div className="mb-5 flex gap-3 overflow-x-auto pb-2">
          {tutors.map(t => (
            <button key={t.id} onClick={() => setSel(t.id)} className={cx('card flex min-w-[220px] shrink-0 items-center gap-3 p-3 text-left cursor-pointer', sel === t.id && 'border-lime')}>
              <Avatar name={t.name} size={42} />
              <div className="flex-1"><p className="font-semibold">{t.name}</p><p className="text-xs text-mute">{t.role}</p></div>
              <span className={cx('text-lg font-bold', t.score >= 85 ? 'text-good' : t.score >= 70 ? 'text-warn' : 'text-bad')}>{t.score}</span>
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card>
          <div className="grid place-items-center gap-3 py-2 text-center">
            <Avatar name={m.name} size={80} />
            <div><p className="text-xl font-semibold">{m.name}</p><p className="text-sm text-mute">{m.role} · {m.experienceYears} years</p></div>
            <ScoreRing score={m.score} size={130} />
            <Badge tone={m.score >= 85 ? 'good' : m.score >= 70 ? 'warn' : 'bad'}>{m.score >= 85 ? 'Excellent' : m.score >= 70 ? 'Good' : 'Needs improvement'}</Badge>
          </div>
        </Card>
        <Card title="Score breakdown" sub="Each factor is scored 0–100, then averaged">
          {r.factors.map(f => (
            <div key={f.key} className="mb-4">
              <div className="mb-1.5 flex flex-wrap justify-between gap-2 text-sm"><span>{f.label} <span className="text-xs text-mute">· filled by {f.filledBy === 'System' ? 'attendance system' : f.filledBy.toLowerCase()}</span></span><b>{f.score}</b></div>
              <div className="h-3 rounded-full bg-panel2"><div className={cx('h-full rounded-full', f.score >= 85 ? 'bg-lime' : f.score >= 70 ? 'bg-sun' : 'bg-orange')} style={{ width: `${f.score}%` }} /></div>
            </div>
          ))}
          <h4 className="mb-2 mt-6 font-semibold">What students said</h4>
          {r.comments.map(c => <p key={c} className="mb-2 rounded-2xl bg-panel2 p-3 text-sm text-zinc-600">“{c}”</p>)}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-sm text-mute">Review month</span><MonthInput pill aria-label="Review month" defaultValue="2026-11" max="2026-11" className="bg-panel2" />
          </div>
        </Card>
      </div>
      {form && <ReviewForm open onClose={() => setForm(null)} by={form} />}
    </>
  )
}
