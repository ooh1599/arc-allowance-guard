import { TokenUSDC } from '@web3icons/react'
import { getUsdc } from '@/onchain-facts'
import { CHAIN_ID } from '@/lib/chain'

const usdcAddress = getUsdc(CHAIN_ID)?.address.toLowerCase()

export function isUsdc(token: string): boolean {
  return token.toLowerCase() === usdcAddress
}

export function TokenBadge({ token, symbol, size = 40 }: { token: string; symbol: string; size?: number }) {
  if (isUsdc(token)) return <TokenUSDC variant="branded" size={size} />
  return (
    <span
      className="display grid shrink-0 place-items-center rounded-full bg-surface-muted font-semibold text-ink-2"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      aria-hidden
    >
      {(symbol[0] ?? '?').toUpperCase()}
    </span>
  )
}
