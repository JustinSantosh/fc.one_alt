// Styled replacements for native <select>, date, month and time inputs, so every control matches the app.
// Pop-up panels render into <body> so a modal's scroll area never clips them.
import { Children, isValidElement, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Clock } from 'lucide-react'

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
export const TODAY = '2026-12-15' // the prototype's "today"
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const pad = (n: number) => String(n).padStart(2, '0')
export const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`
const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return { y, m: (m || 1) - 1, d: d || 1 } }
export const fmtLong = (s: string) => { const { y, m, d } = parse(s); return `${pad(d)} ${MONTHS[m].slice(0, 3)} ${y}` }
export const daysIn = (y: number, m: number) => new Date(y, m + 1, 0).getDate()
export const firstWeekday = (y: number, m: number) => (new Date(y, m, 1).getDay() + 6) % 7 // Monday = 0

/* ---------- shared pop-up ---------- */
function usePopover() {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [style, setStyle] = useState<CSSProperties>({})
  const place = () => {
    const r = trigger.current?.getBoundingClientRect()
    if (!r) return
    const h = panel.current?.offsetHeight ?? 300
    const below = innerHeight - r.bottom
    const up = below < h + 12 && r.top > below
    const width = Math.max(r.width, 220)
    const left = Math.max(8, Math.min(r.left, innerWidth - Math.max(width, 340) - 8))
    setStyle({ position: 'fixed', left, width, ...(up ? { bottom: innerHeight - r.top + 6 } : { top: r.bottom + 6 }) })
  }
  useLayoutEffect(() => { if (open) place() }, [open])
  useEffect(() => {
    if (!open) return
    const down = (e: MouseEvent) => {
      const t = e.target as Node
      if (!panel.current?.contains(t) && !trigger.current?.contains(t)) setOpen(false)
    }
    const key = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); trigger.current?.focus() } }
    addEventListener('mousedown', down); addEventListener('keydown', key, true)
    addEventListener('resize', place); addEventListener('scroll', place, true)
    return () => { removeEventListener('mousedown', down); removeEventListener('keydown', key, true); removeEventListener('resize', place); removeEventListener('scroll', place, true) }
  }, [open])
  return { open, setOpen, trigger, panel, style }
}

function Panel({ pop, children, className, wide }: { pop: ReturnType<typeof usePopover>; children: ReactNode; className?: string; wide?: boolean }) {
  if (!pop.open) return null
  return createPortal(
    <div ref={pop.panel} style={{ ...pop.style, ...(wide ? { width: Math.min(Math.max(Number(pop.style.width) || 0, 300), 340) } : {}) }}
      onClick={e => e.stopPropagation()}
      className={cx('pop z-[70] rounded-[22px] border border-line bg-panel p-2 text-ink shadow-[0_18px_50px_-12px_rgba(0,0,0,.35)]', className)}>
      {children}
    </div>, document.body)
}

const triggerCls = 'flex h-12 w-full items-center justify-between gap-2 rounded-2xl border border-transparent bg-panel2 px-4 text-left text-base text-ink outline-none cursor-pointer focus-visible:border-ink'
const pillCls = 'flex h-11 items-center justify-between gap-2 rounded-full bg-panel px-4 text-left text-sm font-semibold text-ink outline-none cursor-pointer focus-visible:ring-2 focus-visible:ring-ink'

/* ---------- Select (drop-in for <select> with <option> children) ---------- */
type Opt = { value: string; label: ReactNode }
const textOf = (n: ReactNode): string => (typeof n === 'string' || typeof n === 'number' ? String(n) : Array.isArray(n) ? n.map(textOf).join('') : '')
function optionsOf(children: ReactNode): Opt[] {
  return Children.toArray(children).flatMap(c => {
    if (!isValidElement(c) || c.type !== 'option') return []
    const p = c.props as { value?: string; children?: ReactNode }
    return [{ value: String(p.value ?? textOf(p.children)), label: p.children }]
  })
}

export function Select({ children, value, defaultValue, onChange, className, pill, icon, ...rest }: {
  children: ReactNode; value?: string; defaultValue?: string; onChange?: (e: { target: { value: string } }) => void
  className?: string; pill?: boolean; icon?: ReactNode; 'aria-label'?: string
}) {
  const opts = optionsOf(children)
  const [inner, setInner] = useState(defaultValue ?? opts[0]?.value ?? '')
  const cur = value ?? inner
  const pop = usePopover()
  const [active, setActive] = useState(0)
  const pick = (v: string) => { setInner(v); onChange?.({ target: { value: v } }); pop.setOpen(false); pop.trigger.current?.focus() }
  const openAt = () => { setActive(Math.max(0, opts.findIndex(o => o.value === cur))); pop.setOpen(true) }
  const key = (e: KeyboardEvent) => {
    if (!pop.open) { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); openAt() } return }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => Math.min(opts.length - 1, a + 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(0, a - 1)) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (opts[active]) pick(opts[active].value) }
    else if (e.key === 'Tab') pop.setOpen(false)
  }
  const sel = opts.find(o => o.value === cur)
  return (
    <>
      <button type="button" ref={pop.trigger} aria-haspopup="listbox" aria-expanded={pop.open} aria-label={rest['aria-label']}
        onClick={e => { e.preventDefault(); if (pop.open) pop.setOpen(false); else openAt() }} onKeyDown={key}
        className={cx(pill ? pillCls : triggerCls, pop.open && !pill && 'border-ink bg-panel', className)}>
        <span className="flex min-w-0 items-center gap-2 truncate">{icon}{sel?.label ?? <span className="text-zinc-400">Choose…</span>}</span>
        <ChevronDown size={18} className={cx('shrink-0 text-mute transition', pop.open && 'rotate-180')} />
      </button>
      <Panel pop={pop} className="max-h-72 overflow-y-auto">
        <div role="listbox">
          {opts.map((o, i) => (
            <button type="button" role="option" aria-selected={o.value === cur} key={o.value} onMouseEnter={() => setActive(i)} onClick={() => pick(o.value)}
              className={cx('flex min-h-10 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm cursor-pointer', i === active && 'bg-panel2', o.value === cur && 'font-semibold')}>
              {o.label}{o.value === cur && <span className="grid size-6 place-items-center rounded-full bg-lime text-black"><Check size={14} /></span>}
            </button>
          ))}
        </div>
      </Panel>
    </>
  )
}

/* ---------- Calendar ---------- */
// Days view by default. Click the month/year title to jump: years view, then months view, then days.
export function Calendar({ value, onPick, marks = [], max, today }: { value?: string; onPick: (iso: string) => void; marks?: string[]; max?: string; today?: boolean }) {
  const start = parse(value || TODAY)
  const [view, setView] = useState({ y: start.y, m: start.m })
  const [mode, setMode] = useState<'days' | 'months' | 'years'>('days')
  const move = (dm: number) => setView(v => { const t = v.m + dm; return { y: v.y + Math.floor(t / 12), m: ((t % 12) + 12) % 12 } })
  const lead = firstWeekday(view.y, view.m)
  const n = daysIn(view.y, view.m)
  const maxY = max ? Number(max.slice(0, 4)) : 9999
  const decade = Math.floor(view.y / 12) * 12
  const nav = 'grid size-9 shrink-0 place-items-center rounded-full hover:bg-panel2 cursor-pointer disabled:opacity-30 disabled:cursor-default'
  const step = mode === 'days' ? 1 : mode === 'months' ? 12 : 144
  const cell = (on: boolean) => cx('h-11 rounded-full text-sm font-semibold cursor-pointer disabled:cursor-default disabled:text-zinc-300', on ? 'bg-ink text-paper' : 'hover:bg-panel2')
  return (
    <div className="w-full min-w-[280px] p-1">
      <div className="mb-2 flex items-center gap-1">
        <button type="button" aria-label="Previous" className={nav} onClick={() => move(-step)}><ChevronLeft size={16} /></button>
        <button type="button" onClick={() => setMode(mode === 'days' ? 'years' : mode === 'years' ? 'months' : 'days')}
          className="flex h-9 flex-1 items-center justify-center gap-1 rounded-full text-sm font-bold hover:bg-panel2 cursor-pointer" aria-label="Change month or year">
          {mode === 'days' ? `${MONTHS[view.m]} ${view.y}` : mode === 'months' ? view.y : `${decade} – ${decade + 11}`}
          <ChevronDown size={14} className={cx('text-mute transition', mode !== 'days' && 'rotate-180')} />
        </button>
        <button type="button" aria-label="Next" className={nav} disabled={(mode === 'days' ? view.y * 12 + view.m : view.y) >= (mode === 'days' ? (max ? maxY * 12 + Number(max.slice(5, 7)) - 1 : 1e9) : maxY)} onClick={() => move(step)}><ChevronRight size={16} /></button>
      </div>
      {mode === 'years' && (
        <div className="grid grid-cols-3 gap-1.5">
          {Array.from({ length: 12 }, (_, i) => decade + i).map(y => (
            <button type="button" key={y} disabled={y > maxY} className={cell(y === view.y)} onClick={() => { setView(v => ({ ...v, y })); setMode('months') }}>{y}</button>
          ))}
        </div>
      )}
      {mode === 'months' && (
        <div className="grid grid-cols-3 gap-1.5">
          {MONTHS.map((mn, i) => (
            <button type="button" key={mn} disabled={!!max && iso(view.y, i, 1) > max} className={cell(i === view.m)} onClick={() => { setView(v => ({ ...v, m: i })); setMode('days') }}>{mn.slice(0, 3)}</button>
          ))}
        </div>
      )}
      {mode === 'days' && (
        <div className="grid grid-cols-7 gap-y-1">
          {WEEK.map(w => <span key={w} className="grid h-8 place-items-center text-[11px] font-semibold text-mute">{w}</span>)}
          {Array.from({ length: lead }, (_, i) => <span key={'b' + i} />)}
          {Array.from({ length: n }, (_, i) => {
            const d = iso(view.y, view.m, i + 1)
            const on = d === value, off = !!max && d > max
            return (
              <span key={d} className="grid place-items-center">
                <button type="button" disabled={off} onClick={() => onPick(d)}
                  className={cx('relative grid size-9 place-items-center rounded-full text-sm cursor-pointer disabled:cursor-default disabled:text-zinc-300',
                    on ? 'bg-ink font-bold text-paper' : 'hover:bg-panel2', !on && d === TODAY && 'ring-1 ring-ink')}>
                  {i + 1}
                  {marks.includes(d) && <span className={cx('absolute bottom-1 size-1 rounded-full', on ? 'bg-lime' : 'bg-good')} />}
                </button>
              </span>
            )
          })}
        </div>
      )}
      {today && mode === 'days' && (
        <div className="mt-2 flex justify-end border-t border-line pt-2">
          <button type="button" className="rounded-full bg-lime px-3 py-1.5 text-xs font-semibold text-black cursor-pointer" onClick={() => onPick(TODAY)}>Jump to today</button>
        </div>
      )}
    </div>
  )
}

export function DateInput({ value, defaultValue, onChange, marks, max, pill, today, className, placeholder = 'Choose a date', 'aria-label': al }: {
  value?: string; defaultValue?: string; onChange?: (iso: string) => void; marks?: string[]; max?: string; pill?: boolean; today?: boolean; className?: string; placeholder?: string; 'aria-label'?: string
}) {
  const [inner, setInner] = useState(defaultValue ?? '')
  const cur = value ?? inner
  const pop = usePopover()
  return (
    <>
      <button type="button" ref={pop.trigger} aria-haspopup="dialog" aria-expanded={pop.open} aria-label={al}
        onClick={e => { e.preventDefault(); pop.setOpen(!pop.open) }}
        className={cx(pill ? pillCls : triggerCls, pop.open && !pill && 'border-ink bg-panel', className)}>
        <span className={cx('flex items-center gap-2 truncate', !cur && 'text-zinc-400')}>{pill && <CalendarDays size={16} />}{cur ? fmtLong(cur) : placeholder}</span>
        {pill ? <ChevronDown size={16} className="text-mute" /> : <CalendarDays size={18} className="shrink-0 text-mute" />}
      </button>
      <Panel pop={pop} wide>
        <Calendar value={cur} marks={marks} max={max} today={today} onPick={d => { setInner(d); onChange?.(d); pop.setOpen(false) }} />
      </Panel>
    </>
  )
}

/* ---------- Month picker (value 'YYYY-MM') ---------- */
export function MonthInput({ value, defaultValue = TODAY.slice(0, 7), onChange, max = TODAY.slice(0, 7), pill, className, 'aria-label': al }: {
  value?: string; defaultValue?: string; onChange?: (ym: string) => void; max?: string; pill?: boolean; className?: string; 'aria-label'?: string
}) {
  const [inner, setInner] = useState(defaultValue)
  const cur = value ?? inner
  const [y, setY] = useState(Number(cur.slice(0, 4)))
  const pop = usePopover()
  const label = `${MONTHS[Number(cur.slice(5, 7)) - 1]} ${cur.slice(0, 4)}`
  return (
    <>
      <button type="button" ref={pop.trigger} aria-haspopup="dialog" aria-expanded={pop.open} aria-label={al}
        onClick={e => { e.preventDefault(); setY(Number(cur.slice(0, 4))); pop.setOpen(!pop.open) }}
        className={cx(pill ? pillCls : triggerCls, pop.open && !pill && 'border-ink bg-panel', className)}>
        <span className="flex items-center gap-2 truncate">{pill && <CalendarDays size={16} />}{label}</span>
        {pill ? <ChevronDown size={16} className="text-mute" /> : <CalendarDays size={18} className="shrink-0 text-mute" />}
      </button>
      <Panel pop={pop} wide>
        <div className="w-full min-w-[260px] p-1">
          <div className="mb-2 flex items-center">
            <button type="button" aria-label="Previous year" className="grid size-9 place-items-center rounded-full hover:bg-panel2 cursor-pointer" onClick={() => setY(y - 1)}><ChevronLeft size={16} /></button>
            <p className="flex-1 text-center text-sm font-bold">{y}</p>
            <button type="button" aria-label="Next year" disabled={String(y + 1) > max.slice(0, 4)} className="grid size-9 place-items-center rounded-full hover:bg-panel2 cursor-pointer disabled:opacity-30" onClick={() => setY(y + 1)}><ChevronRight size={16} /></button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {MONTHS.map((mn, i) => {
              const ym = `${y}-${pad(i + 1)}`
              return (
                <button type="button" key={mn} disabled={ym > max} onClick={() => { setInner(ym); onChange?.(ym); pop.setOpen(false) }}
                  className={cx('h-11 rounded-full text-sm font-semibold cursor-pointer disabled:cursor-default disabled:text-zinc-300', ym === cur ? 'bg-ink text-paper' : 'hover:bg-panel2')}>{mn.slice(0, 3)}</button>
              )
            })}
          </div>
        </div>
      </Panel>
    </>
  )
}

/* ---------- Time picker (value 'HH:MM', 24 h) ---------- */
export function TimeInput({ value, defaultValue = '', onChange, className, placeholder = 'Choose time', 'aria-label': al }: {
  value?: string; defaultValue?: string; onChange?: (t: string) => void; className?: string; placeholder?: string; 'aria-label'?: string
}) {
  const [inner, setInner] = useState(defaultValue)
  const cur = value ?? inner
  const pop = usePopover()
  const [h, m] = cur ? cur.split(':') : ['', '']
  const set = (hh: string, mm: string) => { const t = `${hh || '07'}:${mm || '00'}`; setInner(t); onChange?.(t) }
  const hours = Array.from({ length: 24 }, (_, i) => pad(i))
  const mins = Array.from({ length: 12 }, (_, i) => pad(i * 5))
  const colRef = useRef<HTMLDivElement>(null)
  useEffect(() => { if (pop.open) colRef.current?.querySelector('[data-on=true]')?.scrollIntoView({ block: 'center' }) }, [pop.open])
  const cell = (on: boolean) => cx('h-9 w-full shrink-0 rounded-full text-sm font-semibold cursor-pointer', on ? 'bg-ink text-paper' : 'hover:bg-panel2')
  return (
    <>
      <button type="button" ref={pop.trigger} aria-haspopup="dialog" aria-expanded={pop.open} aria-label={al}
        onClick={e => { e.preventDefault(); pop.setOpen(!pop.open) }}
        className={cx(triggerCls, pop.open && 'border-ink bg-panel', className)}>
        <span className={cx(!cur && 'text-zinc-400')}>{cur || placeholder}</span>
        <Clock size={18} className="shrink-0 text-mute" />
      </button>
      <Panel pop={pop}>
        <div className="grid grid-cols-2 gap-2 p-1">
          <p className="text-center text-[11px] font-semibold text-mute">Hour</p><p className="text-center text-[11px] font-semibold text-mute">Minute</p>
          <div ref={colRef} className="flex h-56 flex-col gap-1 overflow-y-auto pr-1">
            {hours.map(x => <button type="button" key={x} data-on={h ? x === h : x === '06'} className={cell(x === h)} onClick={() => set(x, m)}>{x}</button>)}
          </div>
          <div className="flex h-56 flex-col gap-1 overflow-y-auto pr-1">
            {mins.map(x => <button type="button" key={x} className={cell(x === m)} onClick={() => { set(h, x); pop.setOpen(false) }}>{x}</button>)}
          </div>
        </div>
      </Panel>
    </>
  )
}
