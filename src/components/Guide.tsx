import { ArrowLeft } from 'lucide-react'
import clsx from 'clsx'
import { IS_TESTNET, NETWORK_LABEL } from '@/lib/chain'
import { Button } from './ui/Button'

interface Section {
  id: string
  title: string
  body: React.ReactNode
}

const Dot = ({ className }: { className: string }) => (
  <span className={clsx('mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle', className)} aria-hidden />
)

const SECTIONS: Section[] = [
  {
    id: 'what',
    title: 'What is a token permission?',
    body: (
      <>
        <p>
          When you use a crypto app (a swap, a bridge, a game), it often asks you to <b>Approve</b> first. That click
          gives the app permission to spend a token from your wallet, up to an amount.
        </p>
        <p>
          Many apps ask for <b>unlimited</b> access so you do not have to approve again. The permission stays open after
          you are done. If that app is hacked, or was never trustworthy, someone can use it to take your tokens without
          asking you again.
        </p>
      </>
    ),
  },
  {
    id: 'steps',
    title: 'How to use Allowance Guard',
    body: (
      <ol className="list-decimal space-y-2 pl-5">
        <li>Click <b>Connect wallet</b>, or paste any address to look without connecting.</li>
        <li>Wait while we read the wallet’s history and check what is still open on the network.</li>
        <li>Read the three summary cards, then the allowance list. The riskiest items come first.</li>
        <li>Open <b>Why this assessment?</b> on any row to see the evidence behind it.</li>
        <li>
          Choose <b>Remove access</b> to close a permission, or <b>Edit limit</b> to keep using the app with a cap.
          Check the details, then confirm in your wallet.
        </li>
      </ol>
    ),
  },
  {
    id: 'assessments',
    title: 'What the assessments mean',
    body: (
      <>
        <p>We only rate what we can see. An assessment is a signal, never a guarantee.</p>
        <ul className="space-y-3">
          <li><Dot className="bg-danger" /><b>High risk.</b> Several warning signs together, such as a personal wallet as the spender plus unlimited access.</li>
          <li><Dot className="bg-amber" /><b>Review.</b> Worth a look: unlimited access, an old permission, or a contract we could not check.</li>
          <li><Dot className="bg-teal" /><b>Low concern.</b> We found supporting evidence, such as a verified or official contract. It is still your decision.</li>
          <li><Dot className="bg-subtle" /><b>Unknown.</b> Not enough information to assess. Unknown does not mean safe.</li>
          <li><Dot className="bg-navy" /><b>Trusted by you.</b> You marked it as known. Saved only in your browser.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'remove-vs-limit',
    title: 'Remove access or edit the limit?',
    body: (
      <>
        <p><b>Remove access</b> sets the permission to zero. The app can no longer spend that token. If you use the app again, it will ask you to approve again.</p>
        <p><b>Edit limit</b> keeps the app working but caps what it can spend. It is available for tokens (ERC-20) only. For NFT access, remove it instead.</p>
      </>
    ),
  },
  {
    id: 'faq',
    title: 'Common questions',
    body: (
      <dl className="space-y-4">
        {[
          ['Does it cost anything?', 'Looking is free. Each change is a normal transaction, so a small network fee may apply. On Arc the fee is paid in USDC.'],
          ['Can Allowance Guard move my funds?', 'No. It can only ask your wallet to sign one transaction at a time, and each one only lowers or removes a permission. You review and confirm every request.'],
          ['When is a change final?', 'Only when the network confirms it. Until then the item is shown as pending, and if you reject it or it fails, the permission stays exactly as it was.'],
          ['Why is something missing?', IS_TESTNET
            ? 'We read the wallet’s own outgoing transactions. Permissions granted through a smart contract wallet or an off-chain signature may not appear.'
            : 'A permission older than the scanned window will not show until you look further back. We scan the first few days, then you can go deeper.'],
          ['Which network is this?', `Allowance Guard is currently set to ${NETWORK_LABEL}.${IS_TESTNET ? ' Testnet tokens have no real value.' : ' Every change uses real funds and cannot be undone.'}`],
        ].map(([q, a]) => (
          <div key={q}>
            <dt className="font-semibold text-navy">{q}</dt>
            <dd className="mt-0.5">{a}</dd>
          </div>
        ))}
      </dl>
    ),
  },
]

export function Guide({ onBack }: { onBack: () => void }) {
  return (
    <div className="space-y-6">
      <div>
        <button onClick={onBack} className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-base font-semibold text-body hover:text-navy">
          <ArrowLeft size={18} aria-hidden /> Back
        </button>
        <h1 className="mt-2 text-4xl font-bold text-navy text-balance">How Allowance Guard works</h1>
        <p className="mt-2 max-w-xl text-pretty text-lg text-body">
          A short guide to token permissions, what we check, and how to clean them up safely.
        </p>
      </div>

      <nav aria-label="Guide sections" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-line bg-white px-4 text-base font-semibold text-navy hover:border-[#9FB1C2]">
            {s.title.replace('?', '')}
          </a>
        ))}
      </nav>

      {SECTIONS.map((s) => (
        <section key={s.id} id={s.id} className="scroll-mt-24 rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
          <h2 className="text-2xl font-bold text-navy text-balance">{s.title}</h2>
          <div className="mt-3 max-w-prose space-y-3 text-pretty text-base leading-relaxed text-body">{s.body}</div>
        </section>
      ))}

      <div className="pb-4 text-center">
        <Button size="lg" onClick={onBack}>Check a wallet</Button>
      </div>
    </div>
  )
}
