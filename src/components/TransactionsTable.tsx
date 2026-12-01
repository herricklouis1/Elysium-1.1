import { useState } from 'react'
import type { Transaction, TransactionType } from '../lib/types'
import { changeColor, formatDate, formatSignedCurrency } from '../lib/format'
import { EmptyState } from './ui'

const TYPES: (TransactionType | 'All')[] = ['All', 'Buy', 'Sell', 'Dividend', 'Deposit', 'Withdrawal']

export default function TransactionsTable({ transactions }: { transactions: Transaction[] }) {
  const [filter, setFilter] = useState<TransactionType | 'All'>('All')
  const list = filter === 'All' ? transactions : transactions.filter((t) => t.type === filter)

  return (
    <div>
      <label className="text-sm text-slate-600 flex items-center gap-2 mb-3">
        Show
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as TransactionType | 'All')}
          className="rounded border px-2 py-1 bg-white"
        >
          {TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      {list.length === 0 ? (
        <EmptyState title="No transactions" message={`No ${filter.toLowerCase()} activity in this period.`} />
      ) : (
        <div className="overflow-x-auto -mx-5">
          <table className="min-w-full text-sm">
            <thead className="text-slate-500 border-b">
              <tr>
                <th scope="col" className="py-2 px-3 font-medium text-left">Date</th>
                <th scope="col" className="py-2 px-3 font-medium text-left">Type</th>
                <th scope="col" className="py-2 px-3 font-medium text-left">Description</th>
                <th scope="col" className="py-2 px-3 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {list.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="py-2 px-3 whitespace-nowrap">{formatDate(t.date)}</td>
                  <td className="py-2 px-3">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs">{t.type}</span>
                  </td>
                  <td className="py-2 px-3">
                    {t.symbol && <span className="font-semibold mr-1">{t.symbol}</span>}
                    {t.description}
                  </td>
                  <td className={`py-2 px-3 text-right tabular-nums ${changeColor(t.amount)}`}>{formatSignedCurrency(t.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
