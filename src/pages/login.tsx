import Head from 'next/head'
import { useRouter } from 'next/router'
import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../lib/auth'

export default function Login() {
  const router = useRouter()
  const { user, ready, signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const next = typeof router.query.next === 'string' && router.query.next.startsWith('/') ? router.query.next : '/dashboard'

  useEffect(() => {
    if (ready && user) router.replace(next)
  }, [ready, user, next, router])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const err = signIn(email, password)
    setError(err)
    if (!err) router.push(next)
  }

  return (
    <>
      <Head><title>Sign in · Elysium Finance</title></Head>
      <div className="max-w-sm mx-auto mt-6 sm:mt-12 bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold text-fidelity">Sign in</h1>
        <p className="mt-1 text-sm text-slate-500">Access your Elysium account.</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="block text-sm font-medium">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-fidelity"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-fidelity"
              required
            />
          </div>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <button type="submit" className="w-full bg-fidelity text-white rounded py-2 font-medium hover:opacity-90">
            Sign in
          </button>
        </form>
        <p className="mt-4 text-xs text-slate-400">Demo login: any valid email and a password of 6+ characters.</p>
      </div>
    </>
  )
}
