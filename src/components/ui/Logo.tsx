import clsx from 'clsx'

/**
 * Brand mark. The emblem is the only thing to swap when the final logo file is dropped in:
 * replace the <svg> in `Emblem` (or render an <img>), and every page picks it up.
 */
export function Emblem({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden className={clsx('shrink-0', className)}>
      <path d="M20 2.5 34.5 8v10.2c0 9.1-5.9 16.2-14.5 19.3C11.4 34.4 5.5 27.3 5.5 18.200V8L20 2.5Z" fill="#102D46" />
      <path d="M20 7.5 30 11.300v6.900c0 6.300-4 11.400-10 13.800-6-2.400-10-7.5-10-13.800v-6.900L20 7.5Z" fill="#E5F7F0" />
      <path d="m14.500 19.500 3.900 3.900 7.300-7.800" stroke="#007F73" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

interface Props {
  /** "auto" shows the emblem alone on small screens and the full lockup from `sm` up. */
  variant?: 'auto' | 'full' | 'emblem'
  className?: string
}

export function Logo({ variant = 'auto', className }: Props) {
  return (
    <span className={clsx('inline-flex items-center gap-2.5', className)}>
      <Emblem />
      {variant !== 'emblem' && (
        <span
          className={clsx(
            'text-[1.0625rem] font-bold leading-none tracking-tight text-navy',
            variant === 'auto' && 'hidden sm:inline',
          )}
        >
          Allowance Guard
        </span>
      )}
      {variant === 'emblem' && <span className="sr-only">Allowance Guard</span>}
      {variant === 'auto' && <span className="sr-only sm:hidden">Allowance Guard</span>}
    </span>
  )
}
