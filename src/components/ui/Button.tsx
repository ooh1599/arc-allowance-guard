import clsx from 'clsx'
import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'dangerOutline'

const VARIANT: Record<Variant, string> = {
  primary: 'bg-teal text-white hover:bg-teal-dark shadow-sm',
  secondary: 'border border-line bg-white text-navy hover:border-[#9FB1C2] hover:bg-canvas',
  ghost: 'text-body hover:bg-[#EEF3F8] hover:text-navy',
  danger: 'bg-danger text-white hover:bg-[#B02C44] shadow-sm',
  dangerOutline: 'border border-[#E8B4BD] bg-white text-danger hover:bg-danger-soft',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: 'md' | 'lg'
  icon?: ReactNode
  loading?: boolean
}

/** Every button is at least 44px tall. */
export function Button({ variant = 'primary', size = 'md', icon, loading, className, children, disabled, ...rest }: Props) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold transition active:scale-[0.99]',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100',
        size === 'lg' ? 'min-h-12' : 'min-h-11',
        VARIANT[variant],
        className,
      )}
    >
      {loading ? <Loader2 size={18} className="animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  )
}
