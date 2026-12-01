import type { AssetClass, Holding } from '../lib/types'
import { formatCurrency } from '../lib/format'
import { marketValue } from '../lib/mockData'

const COLORS: Record<AssetClass | 'Cash', string> = {
  'US Stocks': 'var(--chart-brand)',
  International: '#2f7fd1',
  Bonds: '#3aa58a',
  'Real Estate': '#d08a2c',
  Cash: '#94a3b8',
}

export function allocation(holdings: Holding[], cash: number) {
  const totals = new Map<AssetClass, number>()
  for (const h of holdings) totals.set(h.assetClass, (totals.get(h.assetClass) ?? 0) + marketValue(h))
  if (cash > 0) totals.set('Cash', (totals.get('Cash') ?? 0) + cash)
  const total = Array.from(totals.values()).reduce((a, b) => a + b, 0)
  return Array.from(totals.entries())
    .map(([label, value]) => ({ label, value, pct: total === 0 ? 0 : (value / total) * 100 }))
    .sort((a, b) => b.value - a.value)
}

export default function AllocationChart({ holdings, cash }: { holdings: Holding[]; cash: number }) {
  const slices = allocation(holdings, cash)
  const r = 60
  const c = 2 * Math.PI * r
  let offset = 0

  return (
    <div className="flex flex-col sm:flex-row lg:flex-col items-center gap-6">
      <svg viewBox="0 0 160 160" className="w-40 h-40 shrink-0 -rotate-90" role="img" aria-label="Asset allocation donut chart">
        <circle cx="80" cy="80" r={r} fill="none" stroke="rgb(var(--subtle-strong))" strokeWidth="24" />
        {slices.map((s) => {
          const len = (s.pct / 100) * c
          const el = (
            <circle
              key={s.label}
              cx="80"
              cy="80"
              r={r}
              fill="none"
              stroke={COLORS[s.label]}
              strokeWidth="24"
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-offset}
            >
              <title>{`${s.label}: ${s.pct.toFixed(1)}%`}</title>
            </circle>
          )
          offset += len
          return el
        })}
      </svg>
      <ul className="w-full space-y-2 text-sm">
        {slices.map((s) => (
          <li key={s.label} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: COLORS[s.label] }} aria-hidden="true" />
              {s.label}
            </span>
            <span className="text-muted tabular-nums whitespace-nowrap">
              {s.pct.toFixed(1)}% · {formatCurrency(s.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
