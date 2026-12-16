// Shared component library: every screen builds from these pieces, so the look changes in one place.
import { createContext, useContext, useState, type ReactNode, type ButtonHTMLAttributes, type InputHTMLAttributes } from 'react'
import { ArrowUpRight, CheckCircle2, Fingerprint, TrendingDown, TrendingUp, X } from 'lucide-react'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

export const accent: Record<string, string> = {
  lime: 'bg-lime text-black', purple: 'bg-purple text-black', orange: 'bg-orange text-black',
  mint: 'bg-mint text-black', sun: 'bg-sun text-black', rose: 'bg-rose text-black',
}
const accentKeys = ['lime', 'purple', 'orange', 'mint', 'sun', 'rose']

/* ---------- Buttons ---------- */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'lime' | 'ghost' | 'outline' | 'white' | 'danger'; size?: 'sm' | 'md' | 'lg'; icon?: ReactNode }
export function Button({ variant = 'outline', size = 'md', icon, className, children, ...p }: BtnProps) {
  const v = {
    primary: 'bg-ink text-paper hover:bg-zinc-800',
    lime: 'bg-lime text-black hover:brightness-95',
    white: 'bg-panel text-ink hover:bg-panel2',
    outline: 'border border-line bg-panel text-ink hover:bg-panel2',
    ghost: 'text-zinc-600 hover:bg-panel2',
    danger: 'border border-rose bg-panel text-bad hover:bg-rose/40',
  }[variant]
  const s = { sm: 'h-9 px-3 text-sm', md: 'h-11 px-4 text-sm', lg: 'h-12 px-5 text-[15px]' }[size]
  return (
    <button className={cx('inline-flex items-center justify-center gap-2 rounded-full font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink cursor-pointer disabled:opacity-40', v, s, className)} {...p}>
      {icon}{children}
    </button>
  )
}

export function IconButton({ children, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={cx('grid size-11 place-items-center rounded-full bg-panel text-ink hover:bg-panel2 cursor-pointer', className)} {...p}>{children}</button>
}

/* ---------- Cards ---------- */
export function Card({ className, children, title, sub, action }: { className?: string; children?: ReactNode; title?: ReactNode; sub?: ReactNode; action?: ReactNode }) {
  return (
    <section className={cx('card p-5', className)}>
      {(title || action) && (
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h3 className="text-lg font-semibold leading-tight">{title}</h3>}
            {sub && <p className="mt-0.5 text-sm text-mute">{sub}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  )
}

export function CornerLink({ onClick }: { onClick?: () => void }) {
  return <button onClick={onClick} aria-label="Open" className="grid size-9 place-items-center rounded-full bg-panel2 hover:bg-line cursor-pointer"><ArrowUpRight size={16} /></button>
}

export function Stat({ icon, label, value, sub, trend }: { icon: ReactNode; label: string; value: string; sub: string; trend?: number }) {
  const up = (trend ?? 0) >= 0
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 text-[13px] text-zinc-600 sm:gap-2.5 sm:text-sm">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-panel2 sm:size-9">{icon}</span><span className="line-clamp-2 leading-tight">{label}</span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-[30px] font-bold leading-none tracking-tight sm:text-[38px]">{value}</span>
        {trend !== undefined && (
          <span className={cx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold', up ? 'bg-lime text-black' : 'bg-rose text-black')}>
            {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}{Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="mt-2 text-xs text-mute">{sub}</p>
    </div>
  )
}

/* ---------- Badges & avatars ---------- */
export function Badge({ tone = 'neutral', children }: { tone?: 'good' | 'bad' | 'warn' | 'neutral' | 'info'; children: ReactNode }) {
  const t = {
    good: 'bg-lime/45 text-good', bad: 'bg-rose/60 text-bad', warn: 'bg-sun/60 text-warn',
    neutral: 'bg-panel2 text-zinc-700', info: 'bg-purple/60 text-[#5b2fa0]',
  }[tone]
  return <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold', t)}>{children}</span>
}

export function Chip({ children, active, onClick }: { children: ReactNode; active?: boolean; onClick?: () => void }) {
  return <button onClick={onClick} className={cx('rounded-full px-4 py-2 text-sm font-semibold border cursor-pointer transition', active ? 'bg-ink text-paper border-ink' : 'bg-panel border-line text-ink hover:bg-panel2')}>{children}</button>
}

export function Avatar({ name, size = 40, ring }: { name: string; size?: number; ring?: boolean }) {
  const i = name.split(' ').map(w => w[0]).slice(0, 2).join('')
  const k = accentKeys[name.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % accentKeys.length]
  return (
    <span style={{ width: size, height: size, fontSize: size * 0.36 }} className={cx('grid shrink-0 place-items-center rounded-full font-bold', accent[k], ring && 'ring-2 ring-panel')}>{i}</span>
  )
}

/* ---------- Forms ---------- */
export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-zinc-600">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-mute">{hint}</span>}
    </label>
  )
}
const inputCls = 'h-12 w-full rounded-2xl border border-transparent bg-panel2 px-4 text-base text-ink placeholder:text-zinc-400 outline-none focus:border-ink focus:bg-panel'
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cx(inputCls, p.className)} />
export { Select, DateInput, MonthInput, TimeInput, Calendar } from './pickers'
export const Textarea = (p: InputHTMLAttributes<HTMLTextAreaElement>) => <textarea {...(p as object)} className={cx(inputCls, 'h-24 py-2')} />

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { id: T; label: string }[] }) {
  return (
    <div className="scroll-x">
      <div className="inline-flex gap-1 rounded-full bg-panel p-1">
        {items.map(it => (
          <button key={it.id} onClick={() => onChange(it.id)} className={cx('h-10 whitespace-nowrap rounded-full px-4 text-sm font-medium cursor-pointer transition', value === it.id ? 'bg-ink text-paper' : 'text-zinc-500 hover:text-ink')}>{it.label}</button>
        ))}
      </div>
    </div>
  )
}

/* ---------- Table ---------- */
// right / center: 1-based column numbers to align that way (amounts on the right, toggles centred).
export function Table({ head, children, right = [], center = [] }: { head: string[]; children: ReactNode; right?: number[]; center?: number[] }) {
  return (
    <div className="scroll-x">
      <table data-right={right.join(' ')} data-center={center.join(' ')} className="w-full min-w-[720px] border-separate border-spacing-y-2 text-sm">
        <thead><tr>{head.map(h => <th key={h} className="px-4 pb-1 text-left text-xs font-medium uppercase text-mute">{h}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}
export function Row({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return <tr onClick={onClick} className={cx('bg-panel [&>td]:whitespace-nowrap [&>td]:px-4 [&>td]:py-3 [&>td:first-child]:rounded-l-[22px] [&>td:last-child]:rounded-r-[22px]', onClick && 'cursor-pointer hover:bg-panel2')}>{children}</tr>
}

/* ---------- Modal ---------- */
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/35 p-3 backdrop-blur-sm" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} className={cx('pop card max-h-[92vh] w-full overflow-y-auto rounded-[32px] p-6 shadow-2xl', wide ? 'max-w-3xl' : 'max-w-xl')}>
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full bg-panel2 hover:bg-line cursor-pointer"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Steps({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="mb-6 flex flex-wrap gap-2">
      {steps.map((s, i) => (
        <li key={s} className={cx('flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold', i < current ? 'border-lime bg-lime text-black' : i === current ? 'border-ink bg-ink text-paper' : 'border-line bg-panel text-mute')}>
          <span>{i + 1}</span>{s}
        </li>
      ))}
    </ol>
  )
}

/* ---------- Simulated fingerprint scanner ---------- */
export function Scanner({ onDone, label = 'Place finger on the scanner' }: { onDone?: () => void; label?: string }) {
  const [state, setState] = useState<'idle' | 'scanning' | 'done'>('idle')
  const start = () => {
    setState('scanning')
    setTimeout(() => { setState('done'); onDone?.() }, 1600)
  }
  return (
    <div className="grid place-items-center gap-4 rounded-[24px] border border-dashed border-zinc-300 bg-panel2 py-8 text-center">
      <div className={cx('grid size-28 place-items-center rounded-full border-2 transition', state === 'done' ? 'border-lime bg-lime text-black' : state === 'scanning' ? 'animate-pulse border-ink bg-panel text-ink' : 'border-line bg-panel text-zinc-400')}>
        {state === 'done' ? <CheckCircle2 size={52} /> : <Fingerprint size={56} />}
      </div>
      <p className="text-sm text-zinc-600">{state === 'done' ? 'Fingerprint saved (3 of 3 scans)' : state === 'scanning' ? 'Scanning… keep finger steady' : label}</p>
      {state === 'idle' && <Button variant="primary" onClick={start} icon={<Fingerprint size={16} />}>Start scan</Button>}
    </div>
  )
}

/* ---------- Toasts ---------- */
const ToastCtx = createContext<(msg: string) => void>(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msgs, setMsgs] = useState<{ id: number; text: string }[]>([])
  const push = (text: string) => {
    const id = Date.now() + Math.random()
    setMsgs(m => [...m, { id, text }])
    setTimeout(() => setMsgs(m => m.filter(x => x.id !== id)), 2800)
  }
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed inset-x-0 bottom-24 z-[60] grid justify-center gap-2 px-4 lg:bottom-6">
        {msgs.map(m => (
          <div key={m.id} className="pop flex items-center gap-3 rounded-full bg-ink py-2 pl-2 pr-5 text-sm font-semibold text-paper shadow-xl">
            <span className="grid size-8 place-items-center rounded-full bg-lime text-black"><CheckCircle2 size={18} /></span>{m.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

/* ---------- Email + Excel preview (for "send report" buttons) ---------- */
export function ReportPreview({ subject, to = 'admin@aakargym.in', head, rows, file }: { subject: string; to?: string; head: string[]; rows: (string | number)[][]; file: string }) {
  return (
    <div className="grid gap-4">
      <div className="rounded-[22px] bg-panel2 p-4 text-sm">
        <p><span className="text-mute">To:</span> {to}</p>
        <p><span className="text-mute">Subject:</span> {subject}</p>
        <p className="mt-3 text-zinc-600">Hello Admin, please find today's report attached.</p>
        <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-panel px-3 py-2 font-semibold">
          <span className="rounded-full bg-[#1d7a44] px-2 text-[10px] font-bold text-paper">XLS</span>{file}
        </div>
      </div>
      <div className="scroll-x rounded-[22px] border border-line">
        <table className="w-full min-w-[480px] text-xs">
          <thead className="bg-panel2"><tr>{head.map(h => <th key={h} className="border-b border-line px-3 py-2 text-left font-semibold">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i} className="even:bg-panel2/60">{r.map((c, j) => <td key={j} className="border-b border-line/60 px-3 py-1.5">{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  )
}

export function PageTitle({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[36px] font-bold leading-[1.05] tracking-tight">{title}</h1>
        {sub && <p className="mt-2 text-sm text-mute">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-[22px] border border-dashed border-zinc-300 p-6 text-center text-sm text-mute">{children}</p>
}
