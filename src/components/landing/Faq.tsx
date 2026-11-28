import { ChevronDown } from 'lucide-react'
import { NETWORK_LABEL } from '@/lib/chain'

const FAQ = [
  {
    q: 'What is a token allowance?',
    a: 'When you press Approve in an app, you give that app permission to spend a token from your wallet, up to an amount you or the app chose. The permission stays open until someone removes it, even after you stop using the app.',
  },
  {
    q: 'What does “Unlimited” mean?',
    a: 'The app can spend any amount of that token from your wallet, now and later, without asking you again. It is convenient for apps, but it is the largest permission you can give.',
  },
  {
    q: 'What does read-only inspection mean?',
    a: 'You can paste any wallet address and look at its allowances without connecting a wallet or signing anything. Looking never changes anything and never moves funds.',
  },
  {
    q: 'What happens when I remove access?',
    a: 'Your wallet asks you to confirm one transaction that sets the app’s allowance to zero. A small network fee may apply. Your tokens stay where they are. The app can ask for permission again later if you use it again.',
  },
  {
    q: 'Why do some items say “Unknown”?',
    a: 'We only show an assessment when we have evidence to base it on. When we cannot find enough information about a spender, we say Unknown instead of guessing. Unknown does not mean safe.',
  },
  {
    q: 'Which network does this use?',
    a: `Allowance Guard is currently set to ${NETWORK_LABEL}.`,
  },
]

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 py-14">
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
        <h2 className="text-3xl font-bold text-navy text-balance">Common questions</h2>
        <div className="mt-6 space-y-3">
          {FAQ.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-line bg-white shadow-card">
              <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 rounded-2xl px-5 py-3 text-lg font-semibold text-navy">
                {f.q}
                <ChevronDown size={20} className="shrink-0 text-body transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <p className="px-5 pb-5 text-pretty text-base text-body">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
