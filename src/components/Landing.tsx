import type { Address } from 'viem'
import { ShieldCheck } from 'lucide-react'
import { Hero } from './landing/Hero'
import { Steps } from './landing/Steps'
import { Faq } from './landing/Faq'
import { AddressForm } from './WatchBar'
import { Logo } from './ui/Logo'

interface Props {
  onCheck: (a: Address) => void
  onOpenGuide: () => void
}

export function Landing({ onCheck, onOpenGuide }: Props) {
  return (
    <>
      <Hero />

      <section id="check" className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6">
        <div className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mint text-teal-dark">
              <ShieldCheck size={22} aria-hidden />
            </span>
            <div>
              <h2 className="text-2xl font-bold text-navy">Check any wallet address</h2>
              <p className="mt-1 text-base text-body">Read-only. No connection and no signature needed.</p>
            </div>
          </div>
          <div className="mt-5">
            <AddressForm id="address-input" onSubmit={onCheck} />
          </div>
        </div>
      </section>

      <Steps />
      <Faq />

      <footer className="border-t border-line bg-white py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <Logo variant="full" />
          <button onClick={onOpenGuide} className="min-h-11 text-base font-semibold text-teal-dark underline underline-offset-4">
            Read the full guide
          </button>
        </div>
      </footer>
    </>
  )
}
