import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Seo from '@/components/Seo'
import { useAuth } from '@/lib/auth'

export default function Login() {
  const router = useRouter()
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const next = typeof router.query.next === 'string' && router.query.next.startsWith('/') ? router.query.next : '/dashboard'

  function finish(name: string, mail: string) {
    setBusy(true)
    signIn({ name, email: mail })
    router.push(next)
  }

  // /login?demo=1 signs straight in with the demo account
  useEffect(() => {
    if (!router.isReady || router.query.demo !== '1') return
    signIn({ name: 'Alex', email: 'demo@elysium.app' })
    router.replace(next)
  }, [router, signIn, next])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Please enter a valid email address.')
    if (password.length < 6) return setError('Password must be at least 6 characters.')
    const name = email.split('@')[0].replace(/[^a-z]/gi, ' ').trim() || 'Investor'
    finish(name.charAt(0).toUpperCase() + name.slice(1), email)
  }

  return (
    <div className="mx-auto max-w-md py-10">
      <Seo title="Sign in" />
      <div className="card p-8">
        <h1 className="text-2xl font-bold text-slate-900">Sign in</h1>
        <p className="mt-1 text-sm text-slate-500">Demo mode: any valid email and a 6+ character password will work.</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">Email</label>
            <input id="email" type="email" autoComplete="email" className="input w-full" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">Password</label>
            <input id="password" type="password" autoComplete="current-password" className="input w-full" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-loss">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>

        <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
          <span className="h-px flex-1 bg-slate-200" /> or <span className="h-px flex-1 bg-slate-200" />
        </div>
        <button className="btn-secondary w-full" disabled={busy} onClick={() => finish('Alex', 'demo@elysium.app')}>
          Continue with demo account
        </button>
      </div>
    </div>
  )
}
