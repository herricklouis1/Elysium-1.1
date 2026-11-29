import { pct, tone, usd } from '@/lib/format'
import type { Quote } from '@/lib/types'

export default function Watchlist({ items }: { items: Quote[] }) {
  return (
    <ul className="divide-y divide-slate-100">
      {items.map((q) => (
        <li key={q.symbol} className="flex items-center justify-between py-2.5">
          <div className="min-w-0">
            <div className="font-semibold text-slate-900">{q.symbol}</div>
            <div className="truncate text-xs text-slate-500">{q.name}</div>
          </div>
          <div className="text-right">
            <div className="tabular-nums text-slate-900">{usd(q.price)}</div>
            <div className={`text-xs tabular-nums ${tone(q.changePct)}`}>{pct(q.changePct)}</div>
          </div>
        </li>
      ))}
    </ul>
  )
}
