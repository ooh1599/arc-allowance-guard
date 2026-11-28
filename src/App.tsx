import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAccount } from 'wagmi'
import type { Address } from 'viem'
import { Header, type View } from '@/components/Header'
import { Landing } from '@/components/Landing'
import { Guide } from '@/components/Guide'
import { WatchBar } from '@/components/WatchBar'
import { WalletBar } from '@/components/dashboard/WalletBar'
import { ScoreHero } from '@/components/ScoreHero'
import { ApprovalList } from '@/components/ApprovalList'
import { LimitSheet } from '@/components/LimitSheet'
import { TransactionDialog, type Job } from '@/components/CleanupSheet'
import { Button } from '@/components/ui/Button'
import { useApprovals } from '@/hooks/useApprovals'
import { useTrusted } from '@/hooks/useTrusted'
import { useRevokeQueue } from '@/hooks/useRevokeQueue'
import { assess } from '@/lib/risk'
import type { Assessed } from '@/lib/types'

const readView = (): View => (new URLSearchParams(window.location.search).get('view') === 'guide' ? 'guide' : 'app')

export default function App() {
  const { address } = useAccount()
  const [view, setView] = useState<View>(readView)
  const [watching, setWatching] = useState<Address | null>(null)
  const [limitTarget, setLimitTarget] = useState<Assessed | null>(null)
  const [pending, setPending] = useState<Job[] | null>(null)

  const owner = watching ?? address
  const canAct = !!address && !!owner && owner.toLowerCase() === address.toLowerCase()

  const { status, progress, coverage, deepening, failedChunks, approvals, recheck, rescan, deepen, stopDeepen } =
    useApprovals(owner)
  const { trusted, toggle } = useTrusted(owner)
  const queue = useRevokeQueue(() => void recheck())

  const items = useMemo(() => approvals.map((a) => assess(a, trusted.includes(a.id))), [approvals, trusted])
  const risky = useMemo(
    () => items.filter((i) => i.level === 'high' || i.level === 'medium').sort((a, b) => b.points - a.points),
    [items],
  )

  const navigate = useCallback((v: View) => {
    setView(v)
    window.history.pushState({}, '', v === 'guide' ? '/?view=guide' : '/')
    window.scrollTo({ top: 0 })
  }, [])

  useEffect(() => {
    const onPop = () => setView(readView())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const jobsFor = (list: Assessed[]): Job[] =>
    list.map((i) => ({ approval: i.approval, action: { type: 'revoke' }, level: i.level }))

  const closeTransaction = () => {
    queue.dismiss()
    setPending(null)
  }

  const retry = () => {
    const again = queue.steps
      .filter((s) => s.state === 'failed' || s.state === 'rejected' || s.state === 'skipped')
      .map((s) => ({ approval: s.approval, action: s.action }))
    void queue.run(again)
  }

  const showLanding = view === 'app' && !owner

  return (
    <div className="min-h-dvh bg-canvas">
      <Header
        view={view}
        onLanding={showLanding}
        onNavigate={navigate}
        onHowItWorks={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
      />

      <main id="main">
        {view === 'guide' ? (
          <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
            <Guide onBack={() => navigate('app')} />
          </div>
        ) : showLanding ? (
          <Landing onCheck={setWatching} onOpenGuide={() => navigate('guide')} />
        ) : (
          owner && (
            <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
              <WalletBar owner={owner} readOnly={!canAct} />
              {watching && <WatchBar watching={watching} onStop={() => setWatching(null)} />}
              <ScoreHero status={status} progress={progress} items={items} />

              {status === 'ready' && canAct && risky.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 shadow-card">
                  <p className="text-base text-navy">
                    <strong>{risky.length} item{risky.length > 1 ? 's are' : ' is'} flagged High risk or Review.</strong>{' '}
                    <span className="text-body">You can remove them together. You confirm each one in your wallet.</span>
                  </p>
                  <Button onClick={() => setPending(jobsFor(risky))}>Review and remove {risky.length}</Button>
                </div>
              )}

              <ApprovalList
                status={status}
                coverage={coverage}
                deepening={deepening}
                failedChunks={failedChunks}
                items={items}
                canAct={canAct}
                busy={queue.running}
                onRevoke={(i) => setPending(jobsFor([i]))}
                onLimit={setLimitTarget}
                onToggleTrust={(i) => toggle(i.approval.id)}
                onDeepen={(d) => void deepen(d)}
                onStopDeepen={stopDeepen}
                onRescan={rescan}
              />
              <p className="text-center text-base text-body">
                New to token permissions?{' '}
                <button onClick={() => navigate('guide')} className="min-h-11 font-semibold text-teal-dark underline underline-offset-4">
                  Read the guide
                </button>
              </p>
            </div>
          )
        )}
      </main>

      {limitTarget && (
        <LimitSheet
          approval={limitTarget.approval}
          onClose={() => setLimitTarget(null)}
          onConfirm={(amount) => {
            const target = limitTarget
            setLimitTarget(null)
            setPending([{ approval: target.approval, action: { type: 'limit', amount }, level: target.level }])
          }}
        />
      )}

      {pending && (
        <TransactionDialog
          jobs={pending}
          steps={queue.steps}
          running={queue.running}
          onConfirm={() => void queue.run(pending.map(({ approval, action }) => ({ approval, action })))}
          onRetry={retry}
          onStop={queue.stop}
          onClose={closeTransaction}
        />
      )}
    </div>
  )
}
