import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

// Demo-only session kept in the browser. There is no backend yet, so this
// does NOT provide real security — replace with a real auth provider before
// handling actual accounts.

export type User = { email: string; name: string }

type AuthState = {
  user: User | null
  ready: boolean
  signIn: (email: string, password: string) => string | null
  signOut: () => void
}

const STORAGE_KEY = 'elysium.session'
const AuthContext = createContext<AuthState | null>(null)

function readSession(): User | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed.email === 'string' && typeof parsed.name === 'string') {
      return parsed
    }
  } catch {
    // storage unavailable or corrupted — treat as signed out
  }
  return null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setUser(readSession())
    setReady(true)
  }, [])

  function signIn(email: string, password: string): string | null {
    const trimmed = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return 'Enter a valid email address.'
    if (password.length < 6) return 'Password must be at least 6 characters.'
    const local = trimmed.split('@')[0]
    const next: User = { email: trimmed, name: local.charAt(0).toUpperCase() + local.slice(1) }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // ignore — session just won't persist across reloads
    }
    setUser(next)
    return null
  }

  function signOut() {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, ready, signIn, signOut }}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
