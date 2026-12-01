import Link from 'next/link'
import Seo from '@/components/Seo'
import StockCard from '@/components/StockCard'
import { FEATURED, INDICES } from '@/lib/data'

const FEATURES = [
  { title: 'Portfolio at a glance', body: 'Balances, daily change and total gain, summarised in one place.' },
  { title: 'Performance charts', body: 'Interactive value history across 1M, 3M, 6M and 1Y ranges.' },
  { title: 'Allocation breakdown', body: 'See how your money is split across stocks, bonds, real estate and cash.' },
  { title: 'Holdings & activity', body: 'Sortable holdings and a filterable transaction history.' },
]

export default function Home() {
  return (
    <div className="space-y-12">
      <Seo title="Elysium" description="Elysium — a clean, modern portfolio dashboard prototype." />

      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand-800 via-brand-700 to-brand-500 px-6 py-14 text-white sm:px-12">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-widest text-brand-100">Investing, simplified</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight sm:text-5xl">See your whole financial picture.</h1>
          <p className="mt-4 text-lg text-brand-100">
            Elysium brings your holdings, performance and activity together in one calm, readable dashboard.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login?demo=1" className="inline-flex items-center rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-brand-800 hover:bg-brand-50">
              Try the demo dashboard
            </Link>
            <Link href="/about" className="inline-flex items-center rounded-md border border-white/40 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
              Learn more
            </Link>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-xl font-semibold text-slate-900">Market snapshot</h2>
          <Link href="/markets" className="text-sm font-medium text-brand-600 hover:underline">View markets →</Link>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {INDICES.map((q) => <StockCard key={q.symbol} {...q} isIndex />)}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {FEATURED.map((q) => <StockCard key={q.symbol} {...q} />)}
        </div>
        <p className="mt-2 text-xs text-slate-400">Illustrative prices for demonstration only.</p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-slate-900">What you get</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-5">
              <div className="font-semibold text-slate-900">{f.title}</div>
              <p className="mt-2 text-sm text-slate-500">{f.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
