// Shared component library: every screen builds from these pieces, so the look changes in one place.
import { createContext, useContext, useState, type ReactNode, type ButtonHTMLAttributes, type InputHTMLAttributes, type SelectHTMLAttributes } from 'react'
import { ArrowUpRight, CheckCircle2, Fingerprint, TrendingDown, TrendingUp, X } from 'lucide-react'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

export const accent: Record<string, string> = {
  lime: 'bg-lime text-black', purple: 'bg-purple text-black', orange: 'bg-orange text-black',
  mint: 'bg-mint text-black', sun: 'bg-sun text-black', rose: 'bg-rose text-black',
}
const accentKeys = ['lime', 'purple', 'orange', 'mint', 'sun', 'rose']

/* ---------- Buttons ---------- */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'outline' | 'white' | 'danger'; size?: 'sm' | 'md' | 'lg'; icon?: ReactNode }
export function Button({ variant = 'outline', size = 'md', icon, className, children, ...p }: BtnProps) {
  const v = {
    primary: 'bg-lime text-black hover:brightness-95 shadow-[0_8px_30px_-10px] shadow-lime/60',
    white: 'bg-white text-black hover:bg-zinc-200',
    outline: 'border border-line text-zinc-100 hover:bg-panel2',
    ghost: 'text-zinc-300 hover:bg-panel2',
    danger: 'border border-rose/40 text-rose hover:bg-rose/10',
  }[variant]
  const s = { sm: 'h-9 px-3 text-sm', md: 'h-11 px-4 text-sm', lg: 'h-12 px-5 text-[15px]' }[size]
  return (
    <button className={cx('inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition focus-visible:outline-2 focus-visible:outline-lime cursor-pointer disabled:opacity-40', v, s, className)} {...p}>
      {icon}{children}
    </button>
  )
}

export function IconButton({ children, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={cx('grid size-11 place-items-center rounded-full bg-panel2 border border-line text-zinc-200 hover:bg-zinc-800 cursor-pointer', className)} {...p}>{children}</button>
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
  return <button onClick={onClick} aria-label="Open" className="grid size-9 place-items-center rounded-full bg-panel2 border border-line hover:bg-zinc-800 cursor-pointer"><ArrowUpRight size={16} /></button>
}

export function Stat({ icon, label, value, sub, trend }: { icon: ReactNode; label: string; value: string; sub: string; trend?: number }) {
  const up = (trend ?? 0) >= 0
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2.5 text-sm text-zinc-300">
        <span className="grid size-8 place-items-center rounded-lg bg-panel2 border border-line">{icon}</span>{label}
      </div>
      <div className="mt-4 flex items-center gap-2">
        <span className="text-[26px] font-semibold tracking-tight">{value}</span>
        {trend !== undefined && (
          <span className={cx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold', up ? 'bg-mint/90 text-black' : 'bg-rose/90 text-black')}>
            {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}{Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="mt-0.5 text-xs text-mute">{sub}</p>
    </div>
  )
}

/* ---------- Badges & avatars ---------- */
export function Badge({ tone = 'neutral', children }: { tone?: 'good' | 'bad' | 'warn' | 'neutral' | 'info'; children: ReactNode }) {
  const t = {
    good: 'border-mint/60 text-mint', bad: 'border-rose/60 text-rose', warn: 'border-sun/60 text-sun',
    neutral: 'border-line text-zinc-300', info: 'border-purple/60 text-purple',
  }[tone]
  return <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold', t)}>{children}</span>
}

export function Chip({ children, active, onClick }: { children: ReactNode; active?: boolean; onClick?: () => void }) {
  return <button onClick={onClick} className={cx('rounded-full px-3 py-1.5 text-xs font-semibold border cursor-pointer transition', active ? 'bg-white text-black border-white' : 'border-line text-zinc-300 hover:bg-panel2')}>{children}</button>
}

export function Avatar({ name, size = 40, ring }: { name: string; size?: number; ring?: boolean }) {
  const i = name.split(' ').map(w => w[0]).slice(0, 2).join('')
  const k = accentKeys[name.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % accentKeys.length]
  return (
    <span style={{ width: size, height: size, fontSize: size * 0.36 }} className={cx('grid shrink-0 place-items-center rounded-xl font-bold', accent[k], ring && 'ring-2 ring-bg')}>{i}</span>
  )
}

/* ---------- Forms ---------- */
export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-zinc-300">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-mute">{hint}</span>}
    </label>
  )
}
const inputCls = 'h-11 w-full rounded-xl border border-line bg-panel2 px-3 text-base text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-lime'
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cx(inputCls, p.className)} />
export const Select = ({ children, ...p }: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={cx(inputCls, p.className)}>{children}</select>
export const Textarea = (p: InputHTMLAttributes<HTMLTextAreaElement>) => <textarea {...(p as object)} className={cx(inputCls, 'h-24 py-2')} />

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { id: T; label: string }[] }) {
  return (
    <div className="scroll-x">
      <div className="inline-flex gap-1 rounded-full border border-line bg-panel p-1">
        {items.map(it => (
          <button key={it.id} onClick={() => onChange(it.id)} className={cx('h-9 whitespace-nowrap rounded-full px-4 text-sm font-medium cursor-pointer transition', value === it.id ? 'bg-white text-black' : 'text-zinc-400 hover:text-white')}>{it.label}</button>
        ))}
      </div>
    </div>
  )
}

/* ---------- Table ---------- */
export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="scroll-x">
      <table className="w-full min-w-[720px] border-separate border-spacing-y-2 text-sm">
        <thead><tr>{head.map(h => <th key={h} className="px-4 pb-1 text-left text-xs font-medium uppercase text-mute">{h}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}
export function Row({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return <tr onClick={onClick} className={cx('bg-panel [&>td]:px-4 [&>td]:py-3 [&>td:first-child]:rounded-l-2xl [&>td:last-child]:rounded-r-2xl', onClick && 'cursor-pointer hover:bg-panel2')}>{children}</tr>
}

/* ---------- Modal ---------- */
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-3 backdrop-blur-sm" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} className={cx('pop card max-h-[92vh] w-full overflow-y-auto p-6', wide ? 'max-w-3xl' : 'max-w-xl')}>
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full hover:bg-panel2 cursor-pointer"><X size={18} /></button>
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
        <li key={s} className={cx('flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold', i < current ? 'border-lime/50 text-lime' : i === current ? 'border-white bg-white text-black' : 'border-line text-mute')}>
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
    <div className="grid place-items-center gap-4 rounded-2xl border border-dashed border-line bg-panel2/50 py-8 text-center">
      <div className={cx('grid size-28 place-items-center rounded-full border-2 transition', state === 'done' ? 'border-mint bg-mint/10 text-mint' : state === 'scanning' ? 'animate-pulse border-lime text-lime' : 'border-line text-zinc-400')}>
        {state === 'done' ? <CheckCircle2 size={52} /> : <Fingerprint size={56} />}
      </div>
      <p className="text-sm text-zinc-300">{state === 'done' ? 'Fingerprint saved (3 of 3 scans)' : state === 'scanning' ? 'Scanning… keep finger steady' : label}</p>
      {state === 'idle' && <Button variant="white" onClick={start} icon={<Fingerprint size={16} />}>Start scan</Button>}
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
      <div className="fixed bottom-4 right-4 z-[60] grid gap-2">
        {msgs.map(m => (
          <div key={m.id} className="pop flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-black shadow-xl">
            <CheckCircle2 size={18} className="text-green-600" />{m.text}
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
      <div className="rounded-2xl border border-line bg-panel2 p-4 text-sm">
        <p><span className="text-mute">To:</span> {to}</p>
        <p><span className="text-mute">Subject:</span> {subject}</p>
        <p className="mt-3 text-zinc-300">Hello Admin, please find today's report attached.</p>
        <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-green-700/30 px-3 py-2 text-green-300">
          <span className="rounded bg-green-600 px-1.5 text-[10px] font-bold text-white">XLS</span>{file}
        </div>
      </div>
      <div className="scroll-x rounded-2xl border border-line">
        <table className="w-full min-w-[480px] text-xs">
          <thead className="bg-green-900/40"><tr>{head.map(h => <th key={h} className="border-b border-line px-3 py-2 text-left font-semibold">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i} className="odd:bg-panel2/40">{r.map((c, j) => <td key={j} className="border-b border-line/60 px-3 py-1.5">{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  )
}

export function PageTitle({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[34px] font-semibold leading-[1.05] tracking-tight">{title}</h1>
        {sub && <p className="mt-2 text-sm text-mute">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-mute">{children}</p>
}
