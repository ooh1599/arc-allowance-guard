import { useCallback, useMemo, useState } from 'react'
import type { Address } from 'viem'

const key = (owner: Address) => `sati:trusted:${owner.toLowerCase()}`

function load(owner?: Address): string[] {
  if (!owner) return []
  try {
    const raw = localStorage.getItem(key(owner))
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

/** Approvals the owner has marked "I know this one". Stored only in this browser. */
export function useTrusted(owner?: Address) {
  const [version, setVersion] = useState(0)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const trusted = useMemo(() => load(owner), [owner, version])

  const toggle = useCallback(
    (id: string) => {
      if (!owner) return
      const prev = load(owner)
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      localStorage.setItem(key(owner), JSON.stringify(next))
      setVersion((v) => v + 1)
    },
    [owner],
  )

  return { trusted, toggle }
}
