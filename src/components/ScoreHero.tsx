import { AlertTriangle, AppWindow, Infinity as InfinityIcon, Loader2 } from 'lucide-react'
import type { ScanStatus } from '@/hooks/useApprovals'
import type { ScanProgress } from '@/lib/discover'
import { exposureByToken, formatToken, summarize } from '@/lib/risk'
import type { Assessed } from '@/lib/types'
import { isUsdc } from './TokenBadge'

interface Props {
  status: ScanStatus
  progress: ScanProgress | null
  items: Assessed[]
}

function Card({ icon, label, value, help, tone }: { icon: React.ReactNode; label: string; value: string; help: string; tone?: 'amber' }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
      <div className="flex items-center gap-3">
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone === 'amber' ? 'bg-amber-soft text-amber' : 'bg-mint text-teal-dark'}`}>{icon}</span>
        <p className="text-base font-semibold text-body">{label}</p>
      </div>
      <p className="mt-3 text-4xl font-bold tabular-nums text-navy">{value}</p>
      <p className="mt-1 text-pretty text-base text-body">{help}</p>
    </div>
  )
}

/** Three summary cards. While loading they show a progress banner instead of numbers. */
export function ScoreHero({ status, progress, items }: Props) {
  if (status === 'scanning' || status === 'reading') {
    const known = progress && progress.totalBlocks > 0
    const pct = known ? Math.min(100, Math.round((progress.scannedBlocks / progress.totalBlocks) * 100)) : 0
    return (
      <section aria-live="polite" aria-busy="true" className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <div className="flex items-center gap-3">
          <Loader2 className="animate-spin text-teal" size={24} aria-hidden />
          <div className="min-w-0">
            <p className="text-lg font-bold text-navy">{status === 'scanning' ? 'Reading wallet history' : 'Checking what is still open'}</p>
            <p className="text-base text-body tabular-nums">
              {status === 'reading'
                ? 'Confirming each permission on the network.'
                : known
                  ? `${pct}% scanned`
                  : `${(progress?.scannedBlocks ?? 0).toLocaleString()} transactions checked`}
            </p>
          </div>
        </div>
        {known && (
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Scan progress" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full origin-left rounded-full bg-teal transition-transform duration-300" style={{ width: '100%', transform: `scaleX(${pct / 100})` }} />
          </div>
        )}
        <div className="mt-4 grid gap-3 sm:grid-cols-3" aria-hidden>
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-canvas" />
          ))}
        </div>
      </section>
    )
  }

  const s = summarize(items)
  const usdc = exposureByToken(items).find((e) => isUsdc(e.token))
  return (
    <section aria-label="Summary" className="grid gap-3 sm:grid-cols-3">
      <Card icon={<AppWindow size={20} aria-hidden />} label="Approved apps" value={String(s.apps)} help="Different spenders with open access to your tokens." />
      <Card
        icon={<InfinityIcon size={20} aria-hidden />}
        label="Unlimited allowances"
        value={String(s.unlimited)}
        tone={s.unlimited > 0 ? 'amber' : undefined}
        help={usdc ? `Up to ${formatToken(usdc.atRisk, usdc.decimals)} USDC could be spent right now.` : 'Apps with no cap on what they can spend.'}
      />
      <Card
        icon={<AlertTriangle size={20} aria-hidden />}
        label="Items to review"
        value={String(s.toReview)}
        tone={s.toReview > 0 ? 'amber' : undefined}
        help="High risk, worth a look, or not enough data to tell."
      />
    </section>
  )
}
