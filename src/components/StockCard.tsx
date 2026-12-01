import { pct, tone, usd } from '@/lib/format'

type StockProps = {
  symbol: string
  name: string
  price: number
  changePct: number
  isIndex?: boolean
}

export default function StockCard({ symbol, name, price, changePct, isIndex }: StockProps) {
  const up = changePct >= 0
  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-semibold text-slate-900">{symbol}</div>
          <div className="truncate text-xs text-slate-500">{name}</div>
        </div>
        <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${up ? 'bg-green-50 text-gain' : 'bg-red-50 text-loss'}`}>
          {up ? '▲' : '▼'} {pct(changePct)}
        </span>
      </div>
      <div className={`mt-3 text-lg font-semibold tabular-nums ${tone(changePct)}`}>
        {isIndex ? price.toLocaleString('en-US', { maximumFractionDigits: 2 }) : usd(price)}
      </div>
    </div>
  )
}
