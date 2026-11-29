import { useMemo, useState } from 'react'
import type { Transaction, TransactionType } from '@/lib/types'
import { shortDate, signedUsd, tone, usd } from '@/lib/format'
import EmptyState from './EmptyState'

const TYPES: ('All' | TransactionType)[] = ['All', 'Buy', 'Sell', 'Dividend', 'Deposit', 'Withdrawal']
const BADGE: Record<TransactionType, string> = {
  Buy: 'bg-blue-50 text-blue-700',
  Sell: 'bg-amber-50 text-amber-700',
  Dividend: 'bg-green-50 text-green-700',
  Deposit: 'bg-slate-100 text-slate-700',
  Withdrawal: 'bg-red-50 text-red-700',
}
const PAGE = 8

export default function TransactionsTable({ rows }: { rows: Transaction[] }) {
  const [type, setType] = useState<(typeof TYPES)[number]>('All')
  const [page, setPage] = useState(0)

  const filtered = useMemo(() => (type === 'All' ? rows : rows.filter((r) => r.type === type)), [rows, type])
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE))
  const visible = filtered.slice(page * PAGE, page * PAGE + PAGE)

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">Recent activity</h2>
        <div className="flex flex-wrap gap-1">
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => { setType(t); setPage(0) }}
              className={`rounded-full px-3 py-1 text-xs font-medium ${type === t ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      {visible.length === 0 ? (
        <EmptyState title="No transactions" message={`There is no ${type.toLowerCase()} activity in this period.`} />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-3 py-2 font-medium">Date</th>
                  <th className="px-3 py-2 font-medium">Type</th>
                  <th className="px-3 py-2 font-medium">Description</th>
                  <th className="hidden px-3 py-2 text-right font-medium sm:table-cell">Qty × Price</th>
                  <th className="px-3 py-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((t) => (
                  <tr key={t.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                    <td className="whitespace-nowrap px-3 py-3 text-slate-600">{shortDate(t.date)}</td>
                    <td className="px-3 py-3">
                      <span className={`rounded px-2 py-0.5 text-xs font-medium ${BADGE[t.type]}`}>{t.type}</span>
                    </td>
                    <td className="px-3 py-3">
                      {t.symbol && <span className="mr-1 font-semibold text-slate-900">{t.symbol}</span>}
                      <span className="text-slate-600">{t.description}</span>
                    </td>
                    <td className="hidden px-3 py-3 text-right tabular-nums text-slate-600 sm:table-cell">
                      {t.quantity && t.price ? `${t.quantity} × ${usd(t.price)}` : '—'}
                    </td>
                    <td className={`px-3 py-3 text-right font-medium tabular-nums ${tone(t.amount)}`}>{signedUsd(t.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pages > 1 && (
            <div className="mt-3 flex items-center justify-between text-sm text-slate-500">
              <span>Page {page + 1} of {pages}</span>
              <div className="flex gap-2">
                <button className="btn-secondary" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Previous</button>
                <button className="btn-secondary" disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)}>Next</button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
