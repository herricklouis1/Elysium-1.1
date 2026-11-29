import { createContext, useCallback, useContext, useEffect, useState } from 'react'

// Demo-only authentication: the "session" lives in localStorage.
// Replace with a real auth provider before handling real users.

type User = { name: string; email: string }
type AuthCtx = { user: User | null; ready: boolean; signIn: (u: User) => void; signOut: () => void }

const KEY = 'elysium.session'
const Ctx = createContext<AuthCtx>({ user: null, ready: false, signIn: () => {}, signOut: () => {} })

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) setUser(JSON.parse(raw))
    } catch {}
    setReady(true)
  }, [])

  const signIn = useCallback((u: User) => {
    setUser(u)
    try { localStorage.setItem(KEY, JSON.stringify(u)) } catch {}
  }, [])

  const signOut = useCallback(() => {
    setUser(null)
    try { localStorage.removeItem(KEY) } catch {}
  }, [])

  return <Ctx.Provider value={{ user, ready, signIn, signOut }}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)
