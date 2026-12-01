import Link from 'next/link'
import { useRouter } from 'next/router'
import { useState } from 'react'
import ThemeToggle from './ThemeToggle'

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/about', label: 'About' },
]

export default function Header() {
  const { pathname } = useRouter()
  const [open, setOpen] = useState(false)

  const linkClass = (href: string) =>
    pathname === href ? 'text-brand font-semibold' : 'text-muted hover:text-ink'

  return (
    <header className="bg-surface shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <Link href="/" className="text-brand font-bold text-xl">
              Elysium Finance
            </Link>
            <nav className="ml-8 space-x-4 hidden md:flex" aria-label="Main">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className={linkClass(n.href)} aria-current={pathname === n.href ? 'page' : undefined}>
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/login" className="px-4 py-2 border rounded text-sm hover:bg-subtle">
              Sign in
            </Link>
            <button
              className="md:hidden p-2 rounded hover:bg-subtle"
              aria-label="Toggle menu"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <span aria-hidden="true">☰</span>
            </button>
          </div>
        </div>
        {open && (
          <nav className="md:hidden pb-4 flex flex-col gap-2" aria-label="Mobile">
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
