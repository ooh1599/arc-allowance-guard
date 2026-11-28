import clsx from 'clsx'
import { IS_TESTNET, NETWORK_LABEL } from '@/lib/chain'

/** Always tells the user which network the app is on. Mainnet is flagged as real funds. */
export function NetworkBadge({ className }: { className?: string }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold',
        IS_TESTNET ? 'border-[#B8E6D6] bg-mint text-[#00665C]' : 'border-[#F1D08F] bg-amber-soft text-amber',
        className,
      )}
    >
      <span className={clsx('h-2 w-2 rounded-full', IS_TESTNET ? 'bg-teal' : 'bg-amber')} aria-hidden />
      <span className="hidden min-[420px]:inline">{NETWORK_LABEL}</span>
      <span className="min-[420px]:hidden">{IS_TESTNET ? 'Testnet' : 'Mainnet'}</span>
      {!IS_TESTNET && <span className="hidden sm:inline">· real funds</span>}
    </span>
  )
}
