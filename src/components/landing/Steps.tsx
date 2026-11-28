import { ListChecks, Plug, SlidersHorizontal } from 'lucide-react'

const STEPS = [
  { icon: Plug, title: 'Connect or enter an address', text: 'Connect your wallet, or paste any address to look without connecting.' },
  { icon: ListChecks, title: 'Review', text: 'See every app that can spend your tokens, how much, and why we flagged it.' },
  { icon: SlidersHorizontal, title: 'Manage access', text: 'Remove access, or set a smaller limit where the token supports it. You confirm each change in your wallet.' },
]

export function Steps() {
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-white py-14">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <h2 className="text-3xl font-bold text-navy text-balance">How it works</h2>
        <p className="mt-2 max-w-2xl text-lg text-body">Three steps, no jargon.</p>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-line bg-canvas p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-mint text-teal-dark">
                  <s.icon size={22} aria-hidden />
                </span>
                <span className="text-sm font-semibold uppercase tracking-wider text-body">Step {i + 1}</span>
              </div>
              <h3 className="mt-4 text-xl font-bold text-navy">{s.title}</h3>
              <p className="mt-1 text-pretty text-base text-body">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
