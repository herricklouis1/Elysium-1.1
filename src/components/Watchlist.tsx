import Link from 'next/link'
import { changeColor, formatCurrency, formatPercent } from '../lib/format'
import { quotes } from '../lib/mockData'
import { useWatchlist } from '../lib/useWatchlist'
import { EmptyState, Skeleton } from './ui'

export default function Watchlist() {
  const watch = useWatchlist()
  if (!watch.ready) return <Skeleton className="h-32 w-full" />

  const items = watch.list.map((s) => quotes.find((q) => q.symbol === s)).filter((q): q is (typeof quotes)[number] => !!q)
  if (items.length === 0) {
    return <EmptyState title="Your watchlist is empty" message="Open any stock and choose “Add to watchlist”." />
  }

  return (
    <ul className="divide-y -mx-5">
      {items.map((q) => (
        <li key={q.symbol} className="flex items-center justify-between gap-3 px-5 py-2 hover:bg-subtle">
          <Link href={`/stocks/${q.symbol}`} className="min-w-0">
            <div className="font-semibold">{q.symbol}</div>
            <div className="text-xs text-muted truncate">{q.name}</div>
          </Link>
          <div className="flex items-center gap-3">
            <div className="text-right text-sm tabular-nums">
              <div>{formatCurrency(q.price)}</div>
              <div className={changeColor(q.dayChangePct)}>{formatPercent(q.dayChangePct)}</div>
            </div>
            <button
              onClick={() => watch.toggle(q.symbol)}
              className="rounded p-1 text-muted hover:text-red-600"
              aria-label={`Remove ${q.symbol} from watchlist`}
            >
              ✕
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}
