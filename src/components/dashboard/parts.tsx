import { AlertOctagon, AlertTriangle, BadgeCheck, ExternalLink, HelpCircle, Infinity as InfinityIcon, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge, type Tone } from '@/components/ui/Badge'
import { CHAIN_ID } from '@/lib/chain'
import { ageDays, formatToken, LEVEL_HELP, LEVEL_LABEL } from '@/lib/risk'
import type { Approval, Assessed, RiskLevel } from '@/lib/types'
import { buildAddressExplorerUrl } from '@/onchain-facts'
import { TokenBadge } from '@/components/TokenBadge'

const LEVEL: Record<RiskLevel, { tone: Tone; icon: ReactNode }> = {
  high: { tone: 'danger', icon: <AlertOctagon size={14} aria-hidden /> },
  medium: { tone: 'amber', icon: <AlertTriangle size={14} aria-hidden /> },
  low: { tone: 'teal', icon: <ShieldCheck size={14} aria-hidden /> },
  unknown: { tone: 'neutral', icon: <HelpCircle size={14} aria-hidden /> },
  trusted: { tone: 'navy', icon: <BadgeCheck size={14} aria-hidden /> },
}

export const short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`

export function AssessmentBadge({ level }: { level: RiskLevel }) {
  return (
    <Badge tone={LEVEL[level].tone} icon={LEVEL[level].icon}>
      {LEVEL_LABEL[level]}
    </Badge>
  )
}

/** "Unlimited" is always spelled out in plain words next to the badge. */
export function AllowanceAmount({ a }: { a: Approval }) {
  if (a.unlimited) {
    return (
      <div>
        <Badge tone="amber" icon={<InfinityIcon size={14} aria-hidden />}>
          Unlimited
        </Badge>
        <p className="mt-1 text-sm text-body">
          {a.kind === 'nft' ? 'Every NFT in this collection' : `No cap on ${a.tokenSymbol}`}
        </p>
      </div>
    )
  }
  return (
    <p className="font-semibold tabular-nums text-navy">
      {formatToken(a.allowance, a.decimals)} <span className="font-medium text-body">{a.tokenSymbol}</span>
    </p>
  )
}

export function spenderName(a: Approval): string {
  return a.spenderInfo.knownAs ?? a.spenderInfo.name ?? (a.spenderInfo.isContract === false ? 'Personal wallet' : 'Unknown app')
}

export function SpenderCell({ a }: { a: Approval }) {
  return (
    <div className="min-w-0">
      <p className="truncate font-semibold text-navy">{spenderName(a)}</p>
      <a
        href={buildAddressExplorerUrl(CHAIN_ID, a.spender)}
        target="_blank"
        rel="noopener noreferrer"
        className="mono inline-flex min-h-6 items-center gap-1 text-sm text-body hover:text-navy"
      >
        {short(a.spender)}
        <ExternalLink size={12} aria-hidden />
        <span className="sr-only">Open spender address in the explorer (new tab)</span>
      </a>
    </div>
  )
}

export function TokenCell({ a }: { a: Approval }) {
  return (
    <div className="flex items-center gap-2.5">
      <TokenBadge token={a.token} symbol={a.tokenSymbol} size={32} />
      <div className="min-w-0">
        <p className="truncate font-semibold text-navy">{a.tokenSymbol}</p>
        <p className="truncate text-sm text-body">{a.tokenName}</p>
      </div>
    </div>
  )
}

/** One line for the list, with the full reasoning one tap away. */
export function AssessmentCell({ item }: { item: Assessed }) {
  const lead = item.reasons.find((r) => r.points > 0) ?? item.reasons[0]
  const days = ageDays(item.approval.approvedAt)
  return (
    <div>
      <AssessmentBadge level={item.level} />
      <p className="mt-1.5 text-pretty text-base text-body">{lead?.text ?? LEVEL_HELP[item.level]}</p>
      <details className="group mt-1">
        <summary className="inline-flex min-h-11 cursor-pointer items-center text-base font-semibold text-teal-dark underline underline-offset-4">
          Why this assessment?
        </summary>
        <div className="mt-1 rounded-xl bg-canvas p-3">
          <p className="text-base text-body">{LEVEL_HELP[item.level]}</p>
          {item.reasons.length > 0 && (
            <ul className="mt-2 space-y-1.5">
              {item.reasons.map((r) => (
                <li key={r.text} className="flex items-start gap-2 text-base text-navy">
                  <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${r.points > 0 ? 'bg-danger' : r.points < 0 ? 'bg-teal' : 'bg-subtle'}`} aria-hidden />
                  {r.text}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-sm text-body">Last granted {days === 0 ? 'today' : `${days} day${days > 1 ? 's' : ''} ago`}.</p>
        </div>
      </details>
    </div>
  )
}
