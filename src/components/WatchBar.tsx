import { useState } from 'react'
import { isAddress, getAddress, type Address } from 'viem'
import { Eye, Search, X } from 'lucide-react'
import { Button } from './ui/Button'

interface FormProps {
  id: string
  onSubmit: (a: Address) => void
  /** Short label for the submit button. */
  cta?: string
  placeholder?: string
}

/** Address field for read-only inspection. Validates before enabling the button. */
export function AddressForm({ id, onSubmit, cta = 'Check address', placeholder = '0x… wallet address' }: FormProps) {
  const [value, setValue] = useState('')
  const trimmed = value.trim()
  const invalid = trimmed.length > 0 && !isAddress(trimmed)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isAddress(trimmed)) return
    onSubmit(getAddress(trimmed))
    setValue('')
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <label className="sr-only" htmlFor={id}>
            Wallet address to check, read-only
          </label>
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-subtle" aria-hidden />
          <input
            id={id}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={placeholder}
            spellCheck={false}
            autoComplete="off"
            aria-invalid={invalid}
            aria-describedby={invalid ? `${id}-error` : undefined}
            className="mono min-h-12 w-full rounded-xl border border-line bg-white py-2 pl-11 pr-4 text-base text-navy outline-none placeholder:font-sans placeholder:text-subtle focus:border-teal focus:ring-2 focus:ring-teal/25 aria-[invalid=true]:border-danger"
          />
        </div>
        <Button type="submit" size="lg" disabled={!isAddress(trimmed)}>
          {cta}
        </Button>
      </div>
      {invalid && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-base text-danger">
          That does not look like a wallet address. It should start with 0x and be 42 characters long.
        </p>
      )}
    </form>
  )
}

interface BarProps {
  watching: Address
  onStop: () => void
}

/** Shown on the dashboard while looking at someone else's wallet. */
export function WatchBar({ watching, onStop }: BarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3">
      <p className="flex min-w-0 items-center gap-2 text-base text-body">
        <Eye size={18} className="shrink-0 text-teal" aria-hidden />
        <span>
          Read-only view. You can look, but removing access requires connecting that wallet.
        </span>
      </p>
      <Button variant="secondary" onClick={onStop} icon={<X size={16} aria-hidden />}>
        Stop viewing
        <span className="sr-only"> {watching}</span>
      </Button>
    </div>
  )
}
