import { useCallback, useEffect, useState } from 'react'

const KEY = 'elysium:watchlist'
const EVENT = 'elysium:watchlist-change'
export const DEFAULT_WATCHLIST = ['NVDA', 'TSLA', 'JPM']

function read(): string[] {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return DEFAULT_WATCHLIST
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === 'string') : DEFAULT_WATCHLIST
  } catch {
    return DEFAULT_WATCHLIST
  }
}

function write(list: string[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    // Storage may be blocked (private mode); the list still works for this page view.
  }
  window.dispatchEvent(new Event(EVENT))
}

// Watchlist kept in the browser. Every component using the hook stays in sync.
export function useWatchlist() {
  const [list, setList] = useState<string[]>(DEFAULT_WATCHLIST)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const sync = () => setList(read())
    sync()
    setReady(true)
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const toggle = useCallback((symbol: string) => {
    const current = read()
    write(current.includes(symbol) ? current.filter((s) => s !== symbol) : [...current, symbol])
  }, [])

  return { list, ready, has: (s: string) => list.includes(s), toggle }
}
