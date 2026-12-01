import { AnimatePresence, motion } from 'framer-motion'
import { Check } from 'lucide-react'
import type { ReactNode } from 'react'

export function Card({ children, className = '', onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag onClick={onClick} className={`block w-full rounded-[22px] bg-card p-4 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${onClick ? 'active:scale-[0.98] transition-transform' : ''} ${className}`}>
      {children}
    </Tag>
  )
}

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="px-1 pb-2 pt-3">
      {subtitle && <div className="text-[13px] font-semibold uppercase tracking-wide text-sub">{subtitle}</div>}
      <h1 className="text-[32px] font-bold leading-tight tracking-tight">{title}</h1>
    </header>
  )
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="px-1 pb-2 pt-4 text-[20px] font-semibold tracking-tight">{children}</h2>
}

export function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors ${checked ? 'border-ok bg-ok text-white' : 'border-line'}`}
    >
      {checked && <Check size={16} strokeWidth={3} />}
    </button>
  )
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors ${checked ? 'bg-ok' : 'bg-line'}`}
    >
      <span className={`absolute top-[2px] size-[27px] rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-[2px]'}`} />
    </button>
  )
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-xl bg-line/70 p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={`flex-1 rounded-[10px] py-1.5 text-sm font-medium transition-all ${value === o.id ? 'bg-card shadow-sm' : 'text-sub'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-40 bg-black/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog"
            aria-label={title}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-lg rounded-t-[24px] bg-bg p-4 pb-[calc(16px+env(safe-area-inset-bottom))]"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
            <h3 className="mb-3 text-lg font-semibold">{title}</h3>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex min-h-12 items-center justify-between gap-3 border-b border-line py-2 last:border-0">
      <span>{label}</span>
      {children}
    </label>
  )
}

export const inputCls = 'rounded-lg bg-line/60 px-2 py-1 text-right text-base tabular-nums outline-none focus:ring-2 focus:ring-accent'

export function Button({ children, onClick, variant = 'primary', className = '' }: { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'soft' | 'danger'; className?: string }) {
  const v = { primary: 'bg-accent text-white', soft: 'bg-accent/10 text-accent', danger: 'bg-red-500/10 text-red-500' }[variant]
  return (
    <button onClick={onClick} className={`flex min-h-11 items-center justify-center gap-2 rounded-2xl px-4 font-semibold active:scale-[0.97] transition-transform ${v} ${className}`}>
      {children}
    </button>
  )
}
