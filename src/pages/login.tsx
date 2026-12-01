import Head from 'next/head'
import { useRouter } from 'next/router'
import { useState } from 'react'

// Demo sign-in. There is no backend auth yet: the form validates input and
// then opens the dashboard. Nothing is sent or stored.
export default function Login() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address.')
    if (password.length < 8) return setError('Password must be at least 8 characters.')
    setError(null)
    router.push('/dashboard')
  }

  return (
    <>
      <Head>
        <title>Sign in · Elysium Finance</title>
      </Head>
      <div className="max-w-sm mx-auto mt-8 bg-white rounded-lg shadow p-6">
        <h1 className="text-xl font-bold">Sign in</h1>
        <p className="mt-1 text-sm text-slate-500">Demo only: no account is needed and nothing is sent anywhere.</p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
          <label className="block text-sm">
            <span className="text-slate-700">Email</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-fidelity"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-700">Password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-fidelity"
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          <button type="submit" className="w-full rounded bg-fidelity px-4 py-2 text-white hover:opacity-90">
            Sign in
          </button>
        </form>
      </div>
    </>
  )
}
