import { AlertCircle, Check, CircleDashed, ExternalLink, Loader2, MinusCircle, XCircle } from 'lucide-react'
import type { Step, StepState } from '@/hooks/useRevokeQueue'
import { buildTxExplorerUrl } from '@/onchain-facts'
import { CHAIN_ID } from '@/lib/chain'
import { spenderName } from './dashboard/parts'

const LABEL: Record<StepState, string> = {
  queued: 'Waiting to start',
  signing: 'Waiting for your wallet. Review and confirm the request.',
  confirming: 'Pending. Submitted and waiting for network confirmation.',
  done: 'Confirmed on the network.',
  rejected: 'Rejected in your wallet. Nothing was changed.',
  failed: 'Failed. Nothing was changed.',
  skipped: 'Not started.',
}

const TITLE: Record<StepState, string> = {
  queued: 'Queued',
  signing: 'Confirm in wallet',
  confirming: 'Pending',
  done: 'Confirmed',
  rejected: 'Rejected',
  failed: 'Failed',
  skipped: 'Not started',
}

function StateIcon({ state }: { state: StepState }) {
  if (state === 'done') return <Check size={20} className="text-teal" aria-hidden />
  if (state === 'failed') return <AlertCircle size={20} className="text-danger" aria-hidden />
  if (state === 'rejected') return <XCircle size={20} className="text-amber" aria-hidden />
  if (state === 'skipped') return <MinusCircle size={20} className="text-subtle" aria-hidden />
  if (state === 'queued') return <CircleDashed size={20} className="text-subtle" aria-hidden />
  return <Loader2 size={20} className="animate-spin text-navy" aria-hidden />
}

/** Live status for each transaction. "Confirmed" only appears after the network confirms it. */
export function QueuePanel({ steps }: { steps: Step[] }) {
  return (
    <ul className="space-y-2" aria-live="polite">
      {steps.map((s) => (
        <li key={s.approval.id} className="flex items-start gap-3 rounded-2xl border border-line bg-canvas p-4">
          <span className="mt-0.5">
            <StateIcon state={s.state} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-base font-semibold text-navy">
              {s.action.type === 'limit' ? 'Set limit' : 'Remove access'}: {spenderName(s.approval)} · {s.approval.tokenSymbol}
            </p>
            <p className="text-base text-body">
              <span className="font-semibold text-navy">{TITLE[s.state]}.</span> {s.error && (s.state === 'failed' || s.state === 'skipped') ? s.error : LABEL[s.state]}
            </p>
            {s.txHash && (
              <a
                href={buildTxExplorerUrl(CHAIN_ID, s.txHash)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex min-h-11 items-center gap-1 text-base font-semibold text-teal-dark underline underline-offset-4"
              >
                View transaction <ExternalLink size={14} aria-hidden />
                <span className="sr-only"> (new tab)</span>
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
