import Link from 'next/link'
import { useRouter } from 'next/router'
import { useState } from 'react'
import { useAuth } from '../lib/auth'

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/about', label: 'About' },
]

export default function Header() {
  const router = useRouter()
  const { user, ready, signOut } = useAuth()
  const [open, setOpen] = useState(false)

  function handleSignOut() {
    signOut()
    setOpen(false)
    router.push('/')
  }

  const linkClass = (href: string) =>
    router.pathname === href ? 'text-slate-900 font-medium' : 'text-slate-600 hover:text-slate-900'

  return (
    <header className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <Link href="/" className="text-fidelity font-bold text-xl">Elysium Finance</Link>
            <nav className="ml-8 space-x-4 hidden md:flex">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className={linkClass(n.href)}>{n.label}</Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            {ready && user ? (
              <>
                <span className="hidden sm:inline text-sm text-slate-600">Hi, {user.name}</span>
                <button onClick={handleSignOut} className="px-4 py-2 border rounded text-sm hover:bg-slate-50">
                  Sign out
                </button>
              </>
            ) : (
              <Link href="/login" className="px-4 py-2 border rounded text-sm hover:bg-slate-50">Sign in</Link>
            )}
            <button
              className="md:hidden p-2 rounded hover:bg-slate-100"
              aria-label="Toggle menu"
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 5h14M3 10h14M3 15h14" />
              </svg>
            </button>
          </div>
        </div>
        {open && (
          <nav className="md:hidden pb-4 flex flex-col gap-2">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={linkClass(n.href)} onClick={() => setOpen(false)}>
                {n.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  )
}
