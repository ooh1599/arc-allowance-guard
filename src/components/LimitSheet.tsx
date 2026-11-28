import { useState } from 'react'
import { Amount } from '@/onchain-money'
import { formatToken } from '@/lib/risk'
import type { Approval } from '@/lib/types'
import { Button } from './ui/Button'
import { Dialog } from './ui/Dialog'
import { spenderName } from './dashboard/parts'

interface Props {
  approval: Approval
  onClose: () => void
  onConfirm: (amount: bigint) => void
}

/** Supported for ERC-20 allowances only. NFT access can only be removed. */
export function LimitSheet({ approval: a, onClose, onConfirm }: Props) {
  const [value, setValue] = useState('')

  let parsed: bigint | null = null
  try {
    if (value.trim()) {
      const amt = Amount.parse(value.trim(), a.decimals)
      if (amt.isPositive()) parsed = amt.raw
    }
  } catch {
    parsed = null
  }
  const invalid = value.trim().length > 0 && parsed === null

  return (
    <Dialog
      title={`Edit limit for ${a.tokenSymbol}`}
      description={`Choose how much ${spenderName(a)} may spend. It keeps working, but only up to this amount.`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button disabled={parsed === null} onClick={() => parsed !== null && onConfirm(parsed)}>
            Review change
          </Button>
        </>
      }
    >
      <p className="text-base text-body">
        Current allowance: <strong className="text-navy">{a.unlimited ? 'Unlimited' : `${formatToken(a.allowance, a.decimals)} ${a.tokenSymbol}`}</strong>
      </p>
      <label htmlFor="limit" className="mt-4 block text-base font-semibold text-navy">
        New limit ({a.tokenSymbol})
      </label>
      <input
        id="limit"
        data-autofocus
        inputMode="decimal"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="0.00"
        aria-invalid={invalid}
        aria-describedby={invalid ? 'limit-error' : 'limit-help'}
        className="mt-1 min-h-14 w-full rounded-xl border border-line bg-white px-4 text-2xl font-bold tabular-nums text-navy outline-none focus:border-teal focus:ring-2 focus:ring-teal/25 aria-[invalid=true]:border-danger"
      />
      <div className="mt-2 flex items-center justify-between gap-3 text-base text-body">
        <span id="limit-help" className="tabular-nums">You hold {formatToken(a.balance, a.decimals)} {a.tokenSymbol}</span>
        <Button variant="ghost" onClick={() => setValue(Amount.fromRaw(a.balance, a.decimals).toString())}>
          Use my balance
        </Button>
      </div>
      {invalid && <p id="limit-error" role="alert" className="mt-1 text-base text-danger">Enter a number greater than 0.</p>}
      <p className="mt-3 text-sm text-body">To block access completely, close this and choose Remove access instead.</p>
    </Dialog>
  )
}
