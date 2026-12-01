import type { PortfolioSummary } from '../lib/types'
import { changeColor, formatCurrency, formatPercent, formatSignedCurrency } from '../lib/format'
import { Skeleton } from './ui'

type Item = { label: string; value: string; sub?: string; subColor?: string }

function items(s: PortfolioSummary): Item[] {
  return [
    { label: 'Total balance', value: formatCurrency(s.totalValue) },
    { label: "Today's change", value: formatSignedCurrency(s.dayChange), sub: formatPercent(s.dayChangePct), subColor: changeColor(s.dayChange) },
    { label: 'Total gain/loss', value: formatSignedCurrency(s.totalGain), sub: formatPercent(s.totalGainPct), subColor: changeColor(s.totalGain) },
    { label: 'Cash available', value: formatCurrency(s.cash) },
  ]
}

export default function SummaryCards({ summary }: { summary?: PortfolioSummary }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {summary
        ? items(summary).map((it) => (
            <div key={it.label} className="bg-white rounded-lg shadow p-5">
              <div className="text-sm text-slate-500">{it.label}</div>
              <div className="mt-1 text-2xl font-bold text-slate-900">{it.value}</div>
              {it.sub && <div className={`mt-1 text-sm font-medium ${it.subColor}`}>{it.sub}</div>}
            </div>
          ))
        : Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow p-5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-3 h-7 w-32" />
            </div>
          ))}
    </div>
  )
}
