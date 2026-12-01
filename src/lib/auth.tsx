import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react'

// Demo-only authentication: the "session" lives in localStorage.
// Replace with a real auth provider before handling real users.

type User = { name: string; email: string }
type AuthCtx = { user: User | null; ready: boolean; signIn: (u: User) => void; signOut: () => void }

const KEY = 'elysium.session'
const EVENT = 'elysium-session-change'

function read(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

function subscribe(cb: () => void) {
  window.addEventListener('storage', cb)
  window.addEventListener(EVENT, cb)
  return () => {
    window.removeEventListener('storage', cb)
    window.removeEventListener(EVENT, cb)
  }
}

const noop = () => () => {}

const Ctx = createContext<AuthCtx>({ user: null, ready: false, signIn: () => {}, signOut: () => {} })

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, read, () => null)
  // false during server render and hydration, true once running in the browser
  const ready = useSyncExternalStore(noop, () => true, () => false)

  const user = useMemo<User | null>(() => {
    if (!raw) return null
    try {
      return JSON.parse(raw) as User
    } catch {
      return null
    }
  }, [raw])

  const signIn = useCallback((u: User) => {
    try { localStorage.setItem(KEY, JSON.stringify(u)) } catch {}
    window.dispatchEvent(new Event(EVENT))
  }, [])

  const signOut = useCallback(() => {
    try { localStorage.removeItem(KEY) } catch {}
    window.dispatchEvent(new Event(EVENT))
  }, [])

  return <Ctx.Provider value={{ user, ready, signIn, signOut }}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)
