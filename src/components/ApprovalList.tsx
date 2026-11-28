import { useMemo, useState } from 'react'
import clsx from 'clsx'
import { CheckCircle2, Info, RefreshCw, Search, SearchX } from 'lucide-react'
import type { Coverage, Depth, ScanStatus } from '@/hooks/useApprovals'
import type { ScanProgress } from '@/lib/discover'
import type { Assessed, RiskLevel } from '@/lib/types'
import { LEVEL_LABEL } from '@/lib/risk'
import { Button } from './ui/Button'
import { ApprovalRow, RowActions, type RowHandlers } from './ApprovalRow'
import { AllowanceAmount, AssessmentCell, SpenderCell, TokenCell, spenderName } from './dashboard/parts'

type Tab = 'all' | RiskLevel
const TABS: Tab[] = ['all', 'high', 'medium', 'unknown', 'low', 'trusted']

interface Props extends RowHandlers {
  status: ScanStatus
  coverage: Coverage | null
  deepening: ScanProgress | null
  failedChunks: number
  items: Assessed[]
  onDeepen: (d: Depth) => void
  onStopDeepen: () => void
  onRescan: () => void
}

function Skeleton() {
  return (
    <ul className="space-y-3" aria-hidden>
      {[0, 1, 2].map((i) => (
        <li key={i} className="h-36 animate-pulse rounded-2xl border border-line bg-white" />
      ))}
    </ul>
  )
}

function Notice({ icon, title, children, action }: { icon: React.ReactNode; title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#B9C6D3] bg-white px-6 py-12 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-mint text-teal-dark">{icon}</div>
      <h3 className="mt-3 text-xl font-bold text-navy">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-pretty text-base text-body">{children}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  )
}

function CoveragePanel({ coverage, deepening, failedChunks, onDeepen, onStopDeepen }: Pick<Props, 'coverage' | 'deepening' | 'failedChunks' | 'onDeepen' | 'onStopDeepen'>) {
  if (!coverage) return null
  const pct = deepening ? Math.min(100, Math.round((deepening.scannedBlocks / deepening.totalBlocks) * 100)) : 0
  const title = coverage.txs !== undefined
    ? coverage.full ? `Checked all ${coverage.txs.toLocaleString()} outgoing transactions` : `Checked the latest ${coverage.txs.toLocaleString()} outgoing transactions`
    : coverage.full ? 'Full history checked' : `Checked the last ${Math.round(coverage.days)} days`
  return (
    <div className="mt-6 rounded-2xl border border-line bg-white p-5">
      <p className="flex items-center gap-2 text-base font-semibold text-navy">
        <Info size={18} className="text-teal" aria-hidden /> {title}
      </p>
      <p className="mt-1 text-pretty text-base text-body">
        {coverage.full ? 'Nothing older exists to check.' : 'Older permissions may still be open. Look further back to be sure.'}
      </p>
      {failedChunks > 0 && <p role="status" className="mt-2 text-base text-amber">Some ranges could not be read because the network was busy. Press Re-check to try again.</p>}
      {deepening ? (
        <div className="mt-3">
          <div className="flex items-center justify-between text-base tabular-nums text-body">
            <span>Looking further back · {pct}%</span>
            <Button variant="ghost" onClick={onStopDeepen}>Stop</Button>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Deeper scan progress" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full origin-left rounded-full bg-teal transition-transform duration-300" style={{ width: '100%', transform: `scaleX(${pct / 100})` }} />
          </div>
        </div>
      ) : (
        coverage.txs === undefined && !coverage.full && (
          <div className="mt-3 flex flex-wrap gap-2">
            {([7, 30, 90, 'full'] as const)
              .filter((d) => d === 'full' || d > coverage.days)
              .map((d) => (
                <Button key={d} variant="secondary" onClick={() => onDeepen(d)}>
                  {d === 'full' ? 'Full history (slow)' : `Last ${d} days`}
                </Button>
              ))}
          </div>
        )
      )}
    </div>
  )
}

export function ApprovalList({ status, coverage, deepening, failedChunks, items, onDeepen, onStopDeepen, onRescan, ...handlers }: Props) {
  const [tab, setTab] = useState<Tab>('all')
  const [query, setQuery] = useState('')

  const shown = useMemo(() => {
    const order: Record<RiskLevel, number> = { high: 0, medium: 1, unknown: 2, low: 3, trusted: 4 }
    const q = query.trim().toLowerCase()
    return items
      .filter((i) => tab === 'all' || i.level === tab)
      .filter((i) => {
        if (!q) return true
        const a = i.approval
        return [spenderName(a), a.spender, a.tokenSymbol, a.tokenName, a.token].some((v) => v.toLowerCase().includes(q))
      })
      .sort((a, b) => order[a.level] - order[b.level] || b.points - a.points)
  }, [items, tab, query])

  if (status === 'error') {
    return (
      <Notice icon={<RefreshCw size={22} aria-hidden />} title="We could not load allowances" action={<Button onClick={onRescan}>Try again</Button>}>
        The network or explorer may be busy. This is usually temporary, and nothing about your wallet has changed.
      </Notice>
    )
  }
  if (status === 'scanning' || status === 'reading') return <Skeleton />
  if (status !== 'ready') return null

  const count = (t: Tab) => (t === 'all' ? items.length : items.filter((i) => i.level === t).length)
  const hasUnlimited = items.some((i) => i.approval.unlimited)

  return (
    <section aria-labelledby="allowances-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="allowances-heading" className="text-2xl font-bold text-navy">Allowances</h2>
          <p className="text-base text-body">Apps that can currently spend your tokens, riskiest first.</p>
        </div>
        <Button variant="ghost" onClick={onRescan} icon={<RefreshCw size={16} aria-hidden />}>Re-check</Button>
      </div>

      {hasUnlimited && (
        <p className="mt-4 flex items-start gap-3 rounded-2xl bg-amber-soft p-4 text-pretty text-base text-[#6E3F00]">
          <Info size={20} className="mt-0.5 shrink-0" aria-hidden />
          <span>
            <strong>Unlimited</strong> means the app can spend any amount of that token from your wallet, now or later,
            without asking you again. Removing access or setting a limit closes that door.
          </span>
        </p>
      )}

      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative lg:w-80">
          <label htmlFor="allowance-search" className="sr-only">Search allowances by app, address or token</label>
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-subtle" aria-hidden />
          <input
            id="allowance-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search app, address or token"
            className="min-h-11 w-full rounded-xl border border-line bg-white py-2 pl-11 pr-4 text-base text-navy outline-none placeholder:text-subtle focus:border-teal focus:ring-2 focus:ring-teal/25"
          />
        </div>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter by assessment">
          {TABS.map((t) => (
            <button
              key={t}
              aria-pressed={tab === t}
              onClick={() => setTab(t)}
              className={clsx(
                'min-h-11 shrink-0 rounded-full border px-4 text-base font-semibold tabular-nums transition',
                tab === t ? 'border-navy bg-navy text-white' : 'border-line bg-white text-navy hover:border-[#9FB1C2]',
              )}
            >
              {t === 'all' ? 'All' : LEVEL_LABEL[t]} · {count(t)}
            </button>
          ))}
        </div>
      </div>

      <div aria-live="polite" className="mt-4">
        {shown.length === 0 ? (
          items.length === 0 ? (
            <Notice icon={<CheckCircle2 size={24} aria-hidden />} title="No open allowances found">
              No app can currently spend tokens from this wallet{coverage?.full === false ? ' in the period we checked' : ''}. If you expected to see something, look further back or press Re-check.
            </Notice>
          ) : (
            <Notice icon={<SearchX size={24} aria-hidden />} title="Nothing matches" action={<Button variant="secondary" onClick={() => { setQuery(''); setTab('all') }}>Clear search and filters</Button>}>
              Try a different search, or clear the filters to see all {items.length} allowances.
            </Notice>
          )
        ) : (
          <>
            <ul className="space-y-3 md:hidden">
              {shown.map((i) => (
                <ApprovalRow key={i.approval.id} item={i} {...handlers} />
              ))}
            </ul>
            <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-card md:block">
              <table className="w-full table-fixed border-collapse text-left">
                <caption className="sr-only">Open token allowances</caption>
                <thead className="bg-canvas text-sm font-semibold uppercase tracking-wider text-body">
                  <tr>
                    <th scope="col" className="w-[22%] px-4 py-3">App and spender</th>
                    <th scope="col" className="w-[15%] px-4 py-3">Token</th>
                    <th scope="col" className="w-[16%] px-4 py-3">Can spend</th>
                    <th scope="col" className="w-[27%] px-4 py-3">Assessment</th>
                    <th scope="col" className="w-[20%] px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((i) => (
                    <tr key={i.approval.id} className="border-t border-line align-top">
                      <td className="px-4 py-4"><SpenderCell a={i.approval} /></td>
                      <td className="px-4 py-4"><TokenCell a={i.approval} /></td>
                      <td className="px-4 py-4"><AllowanceAmount a={i.approval} /></td>
                      <td className="px-4 py-4"><AssessmentCell item={i} /></td>
                      <td className="px-4 py-4"><RowActions item={i} {...handlers} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <CoveragePanel coverage={coverage} deepening={deepening} failedChunks={failedChunks} onDeepen={onDeepen} onStopDeepen={onStopDeepen} />
    </section>
  )
}
