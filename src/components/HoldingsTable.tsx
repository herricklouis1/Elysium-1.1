import { useMemo, useState } from 'react'
import type { HoldingRow } from '@/lib/types'
import { pct, signedUsd, tone, usd } from '@/lib/format'
import EmptyState from './EmptyState'

type SortKey = 'symbol' | 'shares' | 'price' | 'marketValue' | 'dayChangePct' | 'gain' | 'gainPct' | 'weight'

const COLS: { key: SortKey; label: string; align?: 'right'; hideSm?: boolean }[] = [
  { key: 'symbol', label: 'Symbol' },
  { key: 'shares', label: 'Qty', align: 'right', hideSm: true },
  { key: 'price', label: 'Price', align: 'right' },
  { key: 'dayChangePct', label: 'Today', align: 'right' },
  { key: 'marketValue', label: 'Value', align: 'right' },
  { key: 'gain', label: 'Total gain', align: 'right', hideSm: true },
  { key: 'weight', label: '% of acct', align: 'right', hideSm: true },
]

export default function HoldingsTable({ rows }: { rows: HoldingRow[] }) {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'marketValue', dir: -1 })
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = q ? rows.filter((r) => r.symbol.toLowerCase().includes(q) || r.name.toLowerCase().includes(q)) : rows
    return [...list].sort((a, b) => {
      const av = a[sort.key]
      const bv = b[sort.key]
      if (typeof av === 'string' && typeof bv === 'string') return av.localeCompare(bv) * sort.dir
      return ((av as number) - (bv as number)) * sort.dir
    })
  }, [rows, sort, query])

  const toggle = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: (s.dir * -1) as 1 | -1 } : { key, dir: key === 'symbol' ? 1 : -1 }))

  return (
    <div>
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Holdings</h2>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by symbol or name"
          className="input w-full sm:w-64"
          aria-label="Filter holdings"
        />
      </div>
      {filtered.length === 0 ? (
        <EmptyState title="No matching holdings" message={`Nothing in this account matches "${query}".`} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                {COLS.map((c) => (
                  <th key={c.key} className={`px-3 py-2 font-medium ${c.align === 'right' ? 'text-right' : 'text-left'} ${c.hideSm ? 'hidden md:table-cell' : ''}`}>
                    <button onClick={() => toggle(c.key)} className="inline-flex items-center gap-1 hover:text-slate-900">
                      {c.label}
                      <span className="text-[10px]">{sort.key === c.key ? (sort.dir === 1 ? '▲' : '▼') : ''}</span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.symbol} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                  <td className="px-3 py-3">
                    <div className="font-semibold text-slate-900">{r.symbol}</div>
                    <div className="max-w-[12rem] truncate text-xs text-slate-500">{r.name}</div>
                  </td>
                  <td className="hidden px-3 py-3 text-right tabular-nums md:table-cell">{r.shares}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{usd(r.price)}</td>
                  <td className={`px-3 py-3 text-right tabular-nums ${tone(r.dayChangePct)}`}>{pct(r.dayChangePct)}</td>
                  <td className="px-3 py-3 text-right font-medium tabular-nums">{usd(r.marketValue)}</td>
                  <td className={`hidden px-3 py-3 text-right tabular-nums md:table-cell ${tone(r.gain)}`}>
                    <div>{signedUsd(r.gain)}</div>
                    <div className="text-xs">{pct(r.gainPct)}</div>
                  </td>
                  <td className="hidden px-3 py-3 text-right tabular-nums md:table-cell">{r.weight.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
