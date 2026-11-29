import { useMemo, useState } from 'react'
import Seo from '@/components/Seo'
import StockCard from '@/components/StockCard'
import { FEATURED, INDICES, WATCHLIST } from '@/lib/data'
import { pct, tone, usd } from '@/lib/format'

const ALL = [...FEATURED, ...WATCHLIST]

export default function Markets() {
  const [q, setQ] = useState('')
  const movers = useMemo(() => [...ALL].sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct)), [])
  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    return s ? movers.filter((m) => m.symbol.toLowerCase().includes(s) || m.name.toLowerCase().includes(s)) : movers
  }, [q, movers])

  return (
    <div className="space-y-8">
      <Seo title="Markets" description="Market indices and top movers." />
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Markets</h1>
        <p className="text-sm text-slate-500">Illustrative market data for demonstration only.</p>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Major indices</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {INDICES.map((i) => <StockCard key={i.symbol} {...i} isIndex />)}
        </div>
      </section>

      <section className="card p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900">Biggest movers</h2>
          <input className="input w-56" type="search" placeholder="Search symbol or company" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search stocks" />
        </div>
        {results.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No stocks match “{q}”.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-3 py-2 font-medium">Symbol</th>
                <th className="hidden px-3 py-2 font-medium sm:table-cell">Company</th>
                <th className="px-3 py-2 text-right font-medium">Price</th>
                <th className="px-3 py-2 text-right font-medium">Change</th>
              </tr>
            </thead>
            <tbody>
              {results.map((m) => (
                <tr key={m.symbol} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                  <td className="px-3 py-3 font-semibold text-slate-900">{m.symbol}</td>
                  <td className="hidden px-3 py-3 text-slate-600 sm:table-cell">{m.name}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{usd(m.price)}</td>
                  <td className={`px-3 py-3 text-right font-medium tabular-nums ${tone(m.changePct)}`}>{pct(m.changePct)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
