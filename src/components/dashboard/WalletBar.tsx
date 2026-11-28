import { useState } from 'react'
import { useAccount } from 'wagmi'
import { AlertTriangle, Check, Copy, ExternalLink, Wallet } from 'lucide-react'
import type { Address } from 'viem'
import { Badge } from '@/components/ui/Badge'
import { NetworkBadge } from '@/components/ui/NetworkBadge'
import { CHAIN_ID, NETWORK_LABEL } from '@/lib/chain'
import { buildAddressExplorerUrl } from '@/onchain-facts'

interface Props {
  owner: Address
  readOnly: boolean
}

export function WalletBar({ owner, readOnly }: Props) {
  const { chainId, isConnected } = useAccount()
  const [copied, setCopied] = useState(false)
  const wrongNetwork = !readOnly && isConnected && chainId !== CHAIN_ID

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(owner)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section aria-label="Wallet" className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mint text-teal-dark">
            <Wallet size={22} aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-wider text-body">
              {readOnly ? 'Viewing (read-only)' : 'Connected wallet'}
            </p>
            <p className="mono break-all text-base font-medium text-navy sm:text-lg">{owner}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <NetworkBadge />
          {readOnly && <Badge tone="neutral">View only</Badge>}
          <button
            onClick={() => void copy()}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-3 text-base font-semibold text-navy hover:bg-canvas"
          >
            {copied ? <Check size={16} className="text-teal" aria-hidden /> : <Copy size={16} aria-hidden />}
            {copied ? 'Copied' : 'Copy'}
            <span className="sr-only"> wallet address</span>
          </button>
          <a
            href={buildAddressExplorerUrl(CHAIN_ID, owner)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-3 text-base font-semibold text-navy hover:bg-canvas"
          >
            Explorer <ExternalLink size={14} aria-hidden />
            <span className="sr-only"> (new tab)</span>
          </a>
        </div>
      </div>
      {wrongNetwork && (
        <p role="status" className="mt-3 flex items-start gap-2 rounded-xl bg-amber-soft px-3 py-2 text-base text-amber">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden />
          Your wallet is on a different network. We will ask you to switch to {NETWORK_LABEL} before any change.
        </p>
      )}
    </section>
  )
}
