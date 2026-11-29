import Link from 'next/link'
import { useRouter } from 'next/router'
import { useState } from 'react'
import { useAuth } from '@/lib/auth'

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/markets', label: 'Markets' },
  { href: '/about', label: 'About' },
]

export default function Header() {
  const router = useRouter()
  const { user, signOut } = useAuth()
  const [open, setOpen] = useState(false)

  const isActive = (href: string) => (href === '/' ? router.pathname === '/' : router.pathname.startsWith(href))

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-brand-700">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-brand-700 text-sm text-white">E</span>
            Elysium
          </Link>
          <nav className="hidden gap-1 md:flex" aria-label="Main">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`rounded-md px-3 py-2 text-sm font-medium transition ${
                  isActive(n.href) ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-sm text-slate-600">Hi, {user.name}</span>
              <button onClick={() => { signOut(); router.push('/') }} className="btn-secondary">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-secondary">Sign in</Link>
              <Link href="/login?demo=1" className="btn-primary">Open demo</Link>
            </>
          )}
        </div>

        <button
          className="rounded-md p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav className="border-t border-slate-200 bg-white px-4 py-3 md:hidden" aria-label="Mobile">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className={`block rounded-md px-3 py-2 text-sm font-medium ${isActive(n.href) ? 'bg-brand-50 text-brand-700' : 'text-slate-700'}`}
            >
              {n.label}
            </Link>
          ))}
          <div className="mt-2 border-t border-slate-100 pt-2">
            {user ? (
              <button onClick={() => { signOut(); setOpen(false); router.push('/') }} className="block w-full rounded-md px-3 py-2 text-left text-sm font-medium text-slate-700">
                Sign out
              </button>
            ) : (
              <Link href="/login" onClick={() => setOpen(false)} className="block rounded-md px-3 py-2 text-sm font-medium text-brand-700">
                Sign in
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}
