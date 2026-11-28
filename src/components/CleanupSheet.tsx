import { Info } from 'lucide-react'
import type { Action, Step } from '@/hooks/useRevokeQueue'
import { IS_TESTNET, NETWORK_LABEL } from '@/lib/chain'
import { formatToken } from '@/lib/risk'
import type { Approval } from '@/lib/types'
import { Button } from './ui/Button'
import { Dialog } from './ui/Dialog'
import { QueuePanel } from './QueuePanel'
import { AllowanceAmount, AssessmentBadge, short, spenderName } from './dashboard/parts'
import type { Assessed } from '@/lib/types'

export interface Job {
  approval: Approval
  action: Action
  level?: Assessed['level']
}

function impact(job: Job): string {
  const a = job.approval
  const app = spenderName(a)
  if (job.action.type === 'limit') {
    return `${app} will only be able to spend up to ${formatToken(job.action.amount, a.decimals)} ${a.tokenSymbol}. It can no longer spend more than that.`
  }
  return a.kind === 'nft'
    ? `${app} will no longer be able to move your ${a.tokenSymbol} NFTs. Your NFTs stay in your wallet.`
    : `${app} will no longer be able to spend your ${a.tokenSymbol}. Your tokens stay in your wallet and nothing is sent anywhere.`
}

function Review({ jobs }: { jobs: Job[] }) {
  return (
    <div className="space-y-4">
      <ul className="space-y-3">
        {jobs.map((j) => (
          <li key={j.approval.id} className="rounded-2xl border border-line bg-canvas p-4">
            <dl className="grid grid-cols-[6rem_1fr] gap-x-3 gap-y-2 text-base">
              <dt className="text-body">App</dt>
              <dd className="font-semibold text-navy">
                {spenderName(j.approval)} <span className="mono text-sm font-normal text-body">({short(j.approval.spender)})</span>
              </dd>
              <dt className="text-body">Token</dt>
              <dd className="font-semibold text-navy">{j.approval.tokenSymbol}</dd>
              <dt className="text-body">Now</dt>
              <dd>
                <AllowanceAmount a={j.approval} />
              </dd>
              <dt className="text-body">Network</dt>
              <dd className="font-semibold text-navy">{NETWORK_LABEL}</dd>
              {j.level && (
                <>
                  <dt className="text-body">Assessment</dt>
                  <dd>
                    <AssessmentBadge level={j.level} />
                  </dd>
                </>
              )}
              <dt className="text-body">Impact</dt>
              <dd className="text-pretty text-navy">{impact(j)}</dd>
            </dl>
          </li>
        ))}
      </ul>
      <p className="flex items-start gap-2 rounded-2xl bg-mint p-4 text-pretty text-base text-[#00504A]">
        <Info size={20} className="mt-0.5 shrink-0" aria-hidden />
        <span>
          Your wallet will ask you to confirm {jobs.length > 1 ? `each of the ${jobs.length} transactions, one at a time` : 'this transaction'}.
          A network fee may apply, paid in USDC on {NETWORK_LABEL}.
          {!IS_TESTNET && ' These are real transactions and cannot be undone.'}
        </span>
      </p>
    </div>
  )
}

function headline(steps: Step[], running: boolean): { title: string; description: string } {
  const n = steps.length
  const count = (s: Step['state']) => steps.filter((x) => x.state === s).length
  if (running) {
    return count('confirming') > 0 && count('signing') === 0
      ? { title: 'Waiting for confirmation', description: 'Your transaction was sent. Nothing is final until the network confirms it.' }
      : { title: 'Confirm in your wallet', description: 'Open your wallet and review the request. We will not mark anything as done until it is confirmed.' }
  }
  if (count('done') === n) return { title: n > 1 ? 'All changes confirmed' : 'Change confirmed', description: 'The network confirmed your transaction. The list has been refreshed.' }
  if (count('rejected') > 0) return { title: 'Request rejected', description: 'You declined in your wallet, so nothing was changed for that item.' }
  if (count('failed') > 0) return { title: 'Something went wrong', description: 'At least one transaction did not go through. Items that failed were not changed.' }
  return { title: 'Stopped', description: 'Some items were not started.' }
}

interface Props {
  jobs: Job[]
  steps: Step[]
  running: boolean
  onConfirm: () => void
  onRetry: () => void
  onStop: () => void
  onClose: () => void
}

/** Review the exact change, then follow it through pending, confirmed, rejected or failed. */
export function TransactionDialog({ jobs, steps, running, onConfirm, onRetry, onStop, onClose }: Props) {
  const reviewing = steps.length === 0
  const allLimit = jobs.every((j) => j.action.type === 'limit')

  if (reviewing) {
    const title = allLimit ? 'Review your new limit' : jobs.length > 1 ? `Remove access for ${jobs.length} apps?` : 'Remove access?'
    return (
      <Dialog
        title={title}
        description="Check the details below. Nothing happens until you confirm in your wallet."
        onClose={onClose}
        footer={
          <>
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button variant={allLimit ? 'primary' : 'danger'} onClick={onConfirm} data-autofocus>
              Continue in wallet
            </Button>
          </>
        }
      >
        <Review jobs={jobs} />
      </Dialog>
    )
  }

  const h = headline(steps, running)
  const needsRetry = !running && steps.some((s) => s.state === 'failed' || s.state === 'rejected' || s.state === 'skipped')
  return (
    <Dialog
      title={h.title}
      description={h.description}
      onClose={onClose}
      locked={running}
      footer={
        running ? (
          steps.length > 1 ? <Button variant="secondary" onClick={onStop}>Stop after this one</Button> : undefined
        ) : (
          <>
            {needsRetry && <Button onClick={onRetry}>Try again</Button>}
            <Button variant={needsRetry ? 'secondary' : 'primary'} onClick={onClose} data-autofocus>Close</Button>
          </>
        )
      }
    >
      <QueuePanel steps={steps} />
    </Dialog>
  )
}
