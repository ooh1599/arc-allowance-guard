import { ShieldCheck, SlidersHorizontal, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import type { Assessed } from '@/lib/types'
import { AllowanceAmount, AssessmentCell, SpenderCell, TokenCell, spenderName } from './dashboard/parts'

export interface RowHandlers {
  canAct: boolean
  busy: boolean
  onRevoke: (a: Assessed) => void
  onLimit: (a: Assessed) => void
  onToggleTrust: (a: Assessed) => void
}

/** Revoke is always offered. Limit editing only exists for ERC-20 allowances. */
export function RowActions({ item, canAct, busy, onRevoke, onLimit, onToggleTrust }: RowHandlers & { item: Assessed }) {
  const a = item.approval
  const blocked = !canAct || busy
  const why = !canAct ? 'Connect this wallet to make changes' : undefined
  const label = `${spenderName(a)}, ${a.tokenSymbol}`
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="dangerOutline" disabled={blocked} title={why} onClick={() => onRevoke(item)} icon={<Trash2 size={16} aria-hidden />}>
        Remove access<span className="sr-only"> for {label}</span>
      </Button>
      {a.kind === 'erc20' ? (
        <Button variant="secondary" disabled={blocked} title={why} onClick={() => onLimit(item)} icon={<SlidersHorizontal size={16} aria-hidden />}>
          Edit limit<span className="sr-only"> for {label}</span>
        </Button>
      ) : (
        <p className="self-center text-sm text-body">Limits can’t be edited for NFT access.</p>
      )}
      <Button variant="ghost" onClick={() => onToggleTrust(item)} icon={<ShieldCheck size={16} aria-hidden />}>
        {item.level === 'trusted' ? 'Stop trusting' : 'I know this app'}
        <span className="sr-only"> {label}</span>
      </Button>
    </div>
  )
}

/** Card layout used on small screens in place of a table row. */
export function ApprovalRow({ item, ...handlers }: RowHandlers & { item: Assessed }) {
  const a = item.approval
  return (
    <li className="rounded-2xl border border-line bg-white p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <SpenderCell a={a} />
        <TokenCell a={a} />
      </div>
      <dl className="mt-4 space-y-4">
        <div>
          <dt className="text-sm font-semibold uppercase tracking-wider text-body">Can spend</dt>
          <dd className="mt-1">
            <AllowanceAmount a={a} />
          </dd>
        </div>
        <div>
          <dt className="text-sm font-semibold uppercase tracking-wider text-body">Assessment</dt>
          <dd className="mt-1">
            <AssessmentCell item={item} />
          </dd>
        </div>
      </dl>
      <div className="mt-4 border-t border-line pt-4">
        <RowActions item={item} {...handlers} />
      </div>
    </li>
  )
}
