import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <div className="text-lg font-bold text-brand-700">Elysium</div>
          <p className="mt-2 max-w-md text-sm text-slate-500">
            A portfolio dashboard prototype built with Next.js, TypeScript and Tailwind CSS.
          </p>
        </div>
        <div>
          <div className="text-sm font-semibold text-slate-900">Product</div>
          <ul className="mt-3 space-y-2 text-sm text-slate-500">
            <li><Link href="/dashboard" className="hover:text-slate-900">Dashboard</Link></li>
            <li><Link href="/markets" className="hover:text-slate-900">Markets</Link></li>
          </ul>
        </div>
        <div>
          <div className="text-sm font-semibold text-slate-900">Company</div>
          <ul className="mt-3 space-y-2 text-sm text-slate-500">
            <li><Link href="/about" className="hover:text-slate-900">About</Link></li>
            <li><Link href="/login" className="hover:text-slate-900">Sign in</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-100">
        <p className="mx-auto max-w-7xl px-4 py-4 text-xs text-slate-400 sm:px-6 lg:px-8">
          © {new Date().getFullYear()} Elysium. Demo project — all account data, prices and transactions are fictional and not investment advice.
        </p>
      </div>
    </footer>
  )
}
