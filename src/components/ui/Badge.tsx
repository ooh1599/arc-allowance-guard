import clsx from 'clsx'
import type { ReactNode } from 'react'

export type Tone = 'neutral' | 'teal' | 'amber' | 'danger' | 'navy'

const TONE: Record<Tone, string> = {
  neutral: 'bg-[#EEF3F8] text-[#2F4358]',
  teal: 'bg-mint text-[#00665C]',
  amber: 'bg-amber-soft text-amber',
  danger: 'bg-danger-soft text-[#A82A40]',
  navy: 'bg-navy text-white',
}

/** Status is always icon + text, never colour alone. */
export function Badge({ tone = 'neutral', icon, children, className }: { tone?: Tone; icon?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <span className={clsx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-sm font-semibold', TONE[tone], className)}>
      {icon}
      {children}
    </span>
  )
}
