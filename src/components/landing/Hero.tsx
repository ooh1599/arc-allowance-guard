import { ConnectKitButton } from 'connectkit'
import { Eye } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { DemoPreview } from './DemoPreview'

export function Hero() {
  const focusCheck = () => {
    const el = document.getElementById('address-input')
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el?.focus({ preventScroll: true })
  }

  return (
    <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-12 pt-10 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:pb-16 lg:pt-16">
      <div>
        <h1 className="text-4xl font-bold leading-[1.1] text-navy text-balance sm:text-5xl lg:text-[3.5rem]">
          Your tokens. Your control.
        </h1>
        <p className="mt-5 max-w-xl text-pretty text-lg text-body">
          See which apps can spend your tokens. Review permissions and remove access you no longer need.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ConnectKitButton.Custom>
            {({ show }) => (
              <Button size="lg" onClick={show}>
                Connect wallet
              </Button>
            )}
          </ConnectKitButton.Custom>
          <Button size="lg" variant="secondary" onClick={focusCheck} icon={<Eye size={18} aria-hidden />}>
            Check a wallet address
          </Button>
        </div>
        <p className="mt-4 flex items-center gap-2 text-base text-body">
          <Eye size={16} className="shrink-0 text-teal" aria-hidden />
          Looking is read-only. Nothing moves unless you confirm it in your wallet.
        </p>
      </div>
      <DemoPreview />
    </section>
  )
}
