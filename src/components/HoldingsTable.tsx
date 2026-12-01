import Link from 'next/link'
import { useMemo, useState } from 'react'
import type { Holding } from '../lib/types'
import { changeColor, formatCurrency, formatPercent, formatSignedCurrency } from '../lib/format'
import { marketValue } from '../lib/mockData'
import { EmptyState } from './ui'

type SortKey = 'symbol' | 'value' | 'gain' | 'day'

function row(h: Holding) {
  const value = marketValue(h)
  const gain = value - h.costBasis
  return { ...h, value, gain, gainPct: h.costBasis === 0 ? 0 : (gain / h.costBasis) * 100 }
}

export default function HoldingsTable({ holdings }: { holdings: Holding[] }) {
  const [sort, setSort] = useState<SortKey>('value')
  const [desc, setDesc] = useState(true)

  const rows = useMemo(() => {
    const list = holdings.map(row)
    const get = (r: ReturnType<typeof row>) =>
      sort === 'symbol' ? r.symbol : sort === 'value' ? r.value : sort === 'gain' ? r.gain : r.dayChangePct
    list.sort((a, b) => {
      const av = get(a)
      const bv = get(b)
      const cmp = typeof av === 'string' ? av.localeCompare(bv as string) : (av as number) - (bv as number)
      return desc ? -cmp : cmp
    })
    return list
  }, [holdings, sort, desc])

  if (holdings.length === 0) {
    return <EmptyState title="No holdings yet" message="Positions you buy will show up here." />
  }

  function header(key: SortKey, label: string, align = 'text-right') {
    const activeSort = sort === key
    return (
      <th scope="col" className={`py-2 px-3 font-medium ${align}`} aria-sort={activeSort ? (desc ? 'descending' : 'ascending') : 'none'}>
        <button
          className="hover:text-ink"
          onClick={() => {
            if (activeSort) setDesc(!desc)
            else {
              setSort(key)
              setDesc(key !== 'symbol')
            }
          }}
        >
          {label}
          {activeSort ? (desc ? ' ↓' : ' ↑') : ''}
        </button>
      </th>
    )
  }

  return (
    <div className="overflow-x-auto -mx-5">
      <table className="min-w-full text-sm">
        <thead className="text-muted border-b">
          <tr>
            {header('symbol', 'Symbol', 'text-left')}
            <th scope="col" className="py-2 px-3 font-medium text-right">Shares</th>
            <th scope="col" className="py-2 px-3 font-medium text-right">Price</th>
            {header('day', 'Day')}
            {header('value', 'Market value')}
            {header('gain', 'Total gain/loss')}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((r) => (
            <tr key={r.symbol} className="hover:bg-subtle">
              <td className="py-2 px-3">
                <Link href={`/stocks/${r.symbol}`} className="font-semibold text-brand hover:underline">
                  {r.symbol}
                </Link>
                <div className="text-xs text-muted">{r.name}</div>
              </td>
              <td className="py-2 px-3 text-right tabular-nums">{r.shares}</td>
              <td className="py-2 px-3 text-right tabular-nums">{formatCurrency(r.price)}</td>
              <td className={`py-2 px-3 text-right tabular-nums ${changeColor(r.dayChangePct)}`}>{formatPercent(r.dayChangePct)}</td>
              <td className="py-2 px-3 text-right tabular-nums">{formatCurrency(r.value)}</td>
              <td className={`py-2 px-3 text-right tabular-nums ${changeColor(r.gain)}`}>
                {formatSignedCurrency(r.gain)}
                <div className="text-xs">{formatPercent(r.gainPct)}</div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
