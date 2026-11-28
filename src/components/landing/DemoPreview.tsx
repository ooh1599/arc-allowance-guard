import { AlertTriangle, HelpCircle, Infinity as InfinityIcon, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'

/** Static, invented examples. Nothing here is read from a chain. */
const DEMO = [
  { app: 'Example swap app', address: '0x1234…abcd', token: 'USDC', amount: 'Unlimited', unlimited: true, level: 'review' },
  { app: 'Example game', address: '0x5678…ef01', token: 'EURC', amount: '50.00 EURC', unlimited: false, level: 'unknown' },
  { app: 'Example official contract', address: '0x9abc…2345', token: 'USDC', amount: '120.00 USDC', unlimited: false, level: 'low' },
] as const

function Level({ level }: { level: (typeof DEMO)[number]['level'] }) {
  if (level === 'review') return <Badge tone="amber" icon={<AlertTriangle size={14} aria-hidden />}>Review</Badge>
  if (level === 'low') return <Badge tone="teal" icon={<ShieldCheck size={14} aria-hidden />}>Low concern</Badge>
  return <Badge tone="neutral" icon={<HelpCircle size={14} aria-hidden />}>Unknown</Badge>
}

export function DemoPreview() {
  return (
    <figure className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6" aria-label="Demo allowance preview">
      <div className="flex items-center justify-between gap-3">
        <figcaption className="text-lg font-bold text-navy">Allowance preview</figcaption>
        <Badge tone="navy">Demo data</Badge>
      </div>
      <p className="mt-1 text-base text-body">This is what you will see for your own wallet.</p>

      <ul className="mt-4 space-y-3">
        {DEMO.map((d) => (
          <li key={d.app} className="rounded-2xl border border-line bg-canvas p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-navy">{d.app}</p>
                <p className="mono text-sm text-body">{d.address}</p>
              </div>
              <Level level={d.level} />
            </div>
            <p className="mt-3 flex flex-wrap items-center gap-x-2 text-base text-body">
              Can spend
              {d.unlimited ? (
                <Badge tone="amber" icon={<InfinityIcon size={14} aria-hidden />}>
                  Unlimited {d.token}
                </Badge>
              ) : (
                <strong className="text-navy">{d.amount}</strong>
              )}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-body">Illustrative examples only. No real apps, addresses or balances.</p>
    </figure>
  )
}
