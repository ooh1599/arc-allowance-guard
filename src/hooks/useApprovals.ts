import { useCallback, useEffect, useRef, useState } from 'react'
import type { Address } from 'viem'
import { IS_TESTNET } from '@/lib/chain'
import {
  blocksForDays,
  daysForBlocks,
  getChainClock,
  scanRange,
  toCandidates,
  type ChainClock,
  type Hit,
  type ScanProgress,
} from '@/lib/discover'
import { discoverViaExplorer } from '@/lib/explorerDiscover'
import { inspectCandidates } from '@/lib/inspect'
import type { Approval, Candidate } from '@/lib/types'

export type ScanStatus = 'idle' | 'scanning' | 'reading' | 'ready' | 'error'
export type Depth = 7 | 30 | 90 | 'full'

export const FIRST_SCAN_DAYS = 3

export interface Coverage {
  /** How many days back have been checked (log scans only). */
  days: number
  /** True when the whole history was read. */
  full: boolean
  /** Set when coverage is "the latest N transactions" (explorer discovery). */
  txs?: number
}

interface Data {
  key: string
  status: ScanStatus
  /** totalBlocks is 0 when the scan has no known size (explorer paging). */
  progress: ScanProgress | null
  deepening: ScanProgress | null
  approvals: Approval[]
  coverage: Coverage | null
  failedChunks: number
}

interface Cache {
  hits: Map<string, Hit>
  oldest: bigint
  clock: ChainClock
  candidates: Candidate[]
}

const fresh = (key: string): Data => ({
  key,
  status: 'scanning',
  progress: null,
  deepening: null,
  approvals: [],
  coverage: null,
  failedChunks: 0,
})

const coverageOf = (c: Cache): Coverage => ({
  days: daysForBlocks(c.clock.head - c.oldest + 1n, c.clock),
  full: c.oldest === 0n,
})

const NO_CLOCK: ChainClock = { head: 0n, headTimestamp: 0, secPerBlock: 1 }

export function useApprovals(owner?: Address) {
  const [nonce, setNonce] = useState(0)
  const [data, setData] = useState<Data | null>(null)
  const cache = useRef<Cache | null>(null)
  const deepenCtrl = useRef<AbortController | null>(null)
  const key = `${owner ?? ''}:${nonce}`

  const patch = useCallback(
    (k: string, p: Partial<Data>) => setData((d) => ({ ...(d?.key === k ? d : fresh(k)), ...p })),
    [],
  )

  useEffect(() => {
    if (!owner) return
    const ctrl = new AbortController()
    cache.current = null
    void (async () => {
      try {
        if (IS_TESTNET) {
          // Testnet: the explorer lists the wallet's own approve transactions, newest first.
          const found = await discoverViaExplorer(
            owner,
            (n) => !ctrl.signal.aborted && patch(key, { progress: { scannedBlocks: n, totalBlocks: 0 } }),
            ctrl.signal,
          )
          if (ctrl.signal.aborted) return
          patch(key, { status: 'reading' })
          const live = await inspectCandidates(owner, found.candidates)
          if (ctrl.signal.aborted) return
          cache.current = { hits: new Map(), oldest: 0n, clock: NO_CLOCK, candidates: found.candidates }
          patch(key, {
            status: 'ready',
            approvals: live,
            coverage: { days: 0, full: found.complete, txs: found.scannedTxs },
          })
          return
        }

        const clock = await getChainClock()
        const from = clock.head - blocksForDays(FIRST_SCAN_DAYS, clock)
        const start = from > 0n ? from : 0n
        const { hits, failedChunks } = await scanRange(
          owner,
          start,
          clock.head,
          (p) => !ctrl.signal.aborted && patch(key, { progress: p }),
          ctrl.signal,
        )
        if (ctrl.signal.aborted) return
        patch(key, { status: 'reading', failedChunks })
        const candidates = await toCandidates(hits, clock)
        const live = await inspectCandidates(owner, candidates)
        if (ctrl.signal.aborted) return
        cache.current = { hits, oldest: start, clock, candidates }
        patch(key, { status: 'ready', approvals: live, coverage: coverageOf(cache.current) })
      } catch {
        if (!ctrl.signal.aborted) patch(key, { status: 'error' })
      }
    })()
    return () => {
      ctrl.abort()
      deepenCtrl.current?.abort()
    }
  }, [owner, key, patch])

  /** Re-reads the chain for known pairs only (fast). Used after revoking. */
  const recheck = useCallback(async () => {
    const c = cache.current
    if (!owner || !c) return
    const live = await inspectCandidates(owner, c.candidates)
    patch(key, { approvals: live })
  }, [owner, key, patch])

  /** Mainnet only: scans further back in time and merges what it finds. Newer events always win. */
  const deepen = useCallback(
    async (depth: Depth) => {
      const c = cache.current
      if (IS_TESTNET || !owner || !c || deepenCtrl.current) return
      const target = depth === 'full' ? 0n : c.clock.head - blocksForDays(depth, c.clock)
      const from = target > 0n ? target : 0n
      if (from >= c.oldest) return
      const ctrl = new AbortController()
      deepenCtrl.current = ctrl
      patch(key, { deepening: { scannedBlocks: 0, totalBlocks: Number(c.oldest - from) } })
      try {
        const { hits, failedChunks } = await scanRange(
          owner,
          from,
          c.oldest - 1n,
          (p) => patch(key, { deepening: p }),
          ctrl.signal,
        )
        for (const [k, h] of hits) if (!c.hits.has(k)) c.hits.set(k, h)
        c.oldest = from
        c.candidates = await toCandidates(c.hits, c.clock)
        const live = await inspectCandidates(owner, c.candidates)
        patch(key, { approvals: live, coverage: coverageOf(c), failedChunks })
      } catch {
        // Stopped by the user or the network gave up. Keep what we already had.
      } finally {
        deepenCtrl.current = null
        patch(key, { deepening: null })
      }
    },
    [owner, key, patch],
  )

  const stopDeepen = useCallback(() => deepenCtrl.current?.abort(), [])
  const rescan = useCallback(() => setNonce((n) => n + 1), [])

  const cur = data?.key === key ? data : fresh(key)
  return {
    status: owner ? cur.status : ('idle' as ScanStatus),
    progress: cur.progress,
    deepening: cur.deepening,
    coverage: cur.coverage,
    failedChunks: cur.failedChunks,
    approvals: owner ? cur.approvals : [],
    recheck,
    rescan,
    deepen,
    stopDeepen,
  }
}
