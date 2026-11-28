import { ConnectKitButton } from 'connectkit'
import { BookOpen } from 'lucide-react'
import { Logo } from './ui/Logo'
import { NetworkBadge } from './ui/NetworkBadge'
import { Button } from './ui/Button'

export type View = 'app' | 'guide'

interface Props {
  view: View
  /** True on the marketing page, where "How it works" scrolls to the steps. */
  onLanding: boolean
  onNavigate: (v: View) => void
  onHowItWorks: () => void
}

export function Header({ view, onLanding, onNavigate, onHowItWorks }: Props) {
  const howItWorks = () => (onLanding && view === 'app' ? onHowItWorks() : onNavigate(view === 'guide' ? 'app' : 'guide'))
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <button onClick={() => onNavigate('app')} className="rounded-xl py-1 text-left" aria-label="Allowance Guard home">
          <Logo />
        </button>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <button
            onClick={howItWorks}
            className="hidden min-h-11 items-center rounded-xl px-3 text-base font-semibold text-body hover:bg-[#EEF3F8] hover:text-navy sm:inline-flex"
          >
            How it works
          </button>
          <button
            onClick={howItWorks}
            aria-label="How it works"
            className="grid h-11 w-11 place-items-center rounded-xl text-body hover:bg-[#EEF3F8] sm:hidden"
          >
            <BookOpen size={20} />
          </button>
          <NetworkBadge />
          <ConnectKitButton.Custom>
            {({ isConnected, show, truncatedAddress }) => (
              <Button onClick={show} variant={isConnected ? 'secondary' : 'primary'} className="px-3 sm:px-5">
                {isConnected ? truncatedAddress : 'Connect wallet'}
              </Button>
            )}
          </ConnectKitButton.Custom>
        </div>
      </nav>
    </header>
  )
}
