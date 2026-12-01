import Head from 'next/head'
import Link from 'next/link'
import StockCard from '../components/StockCard'
import { changeColor, formatCurrency, formatPercent } from '../lib/format'
import { computeSummary } from '../lib/mockData'

const MARKET = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: '$178.34', change: '+1.12%' },
  { symbol: 'GOOG', name: 'Alphabet', price: '$130.22', change: '-0.45%' },
  { symbol: 'AMZN', name: 'Amazon', price: '$99.88', change: '+0.32%' },
]

export default function Home() {
  const summary = computeSummary()
  return (
    <div>
      <Head>
        <title>Elysium Finance</title>
      </Head>
      <section className="rounded-lg bg-gradient-to-r from-fidelity to-blue-500 text-white p-6 sm:p-10 mb-8">
        <h1 className="text-3xl font-bold">Elysium Finance</h1>
        <p className="mt-2 max-w-2xl">A clean, professional financial portal prototype.</p>
        <Link href="/dashboard" className="mt-6 inline-block rounded bg-white px-4 py-2 font-medium text-fidelity hover:bg-blue-50">
          Open dashboard
        </Link>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Market Snapshot</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {MARKET.map((m) => (
              <Link key={m.symbol} href={`/stocks/${m.symbol}`} className="block rounded-lg focus:outline-none focus:ring-2 focus:ring-fidelity">
                <StockCard {...m} />
              </Link>
            ))}
          </div>
        </div>

        <aside className="bg-surface shadow rounded-lg p-4 h-full">
          <h3 className="font-semibold">Account Summary</h3>
          <div className="mt-4">
            <div className="text-sm text-muted">Total balance</div>
            <div className="text-2xl font-bold">{formatCurrency(summary.totalValue)}</div>
            <div className={`mt-2 text-sm ${changeColor(summary.dayChangePct)}`}>{formatPercent(summary.dayChangePct)} today</div>
          </div>
        </aside>
      </section>
    </div>
  )
}
