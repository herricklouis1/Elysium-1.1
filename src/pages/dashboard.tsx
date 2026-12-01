import Head from 'next/head'
import { useRouter } from 'next/router'
import { useEffect } from 'react'
import { useAuth } from '../lib/auth'

const HOLDINGS = [
  { symbol: 'AAPL', name: 'Apple Inc.', shares: 120, price: 178.34 },
  { symbol: 'GOOG', name: 'Alphabet', shares: 80, price: 130.22 },
  { symbol: 'AMZN', name: 'Amazon', shares: 150, price: 99.88 },
  { symbol: 'VTI', name: 'Vanguard Total Stock Market ETF', shares: 210, price: 238.5 },
]

const fmt = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

export default function Dashboard() {
  const router = useRouter()
  const { user, ready } = useAuth()

  useEffect(() => {
    if (ready && !user) router.replace('/login?next=/dashboard')
  }, [ready, user, router])

  if (!ready || !user) {
    return <p className="text-slate-500">Loading…</p>
  }

  const total = HOLDINGS.reduce((s, h) => s + h.shares * h.price, 0)

  return (
    <>
      <Head><title>Dashboard · Elysium Finance</title></Head>
      <h1 className="text-2xl font-bold">Welcome back, {user.name}</h1>
      <p className="mt-1 text-slate-500">Here&apos;s your portfolio overview (sample data).</p>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white shadow rounded-lg p-4">
          <div className="text-sm text-slate-500">Portfolio value</div>
          <div className="text-2xl font-bold">{fmt(total)}</div>
        </div>
        <div className="bg-white shadow rounded-lg p-4">
          <div className="text-sm text-slate-500">Positions</div>
          <div className="text-2xl font-bold">{HOLDINGS.length}</div>
        </div>
        <div className="bg-white shadow rounded-lg p-4">
          <div className="text-sm text-slate-500">Today</div>
          <div className="text-2xl font-bold text-green-600">+0.8%</div>
        </div>
      </div>

      <div className="mt-6 bg-white shadow rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-3">Symbol</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3 text-right">Shares</th>
              <th className="px-4 py-3 text-right">Price</th>
              <th className="px-4 py-3 text-right">Value</th>
            </tr>
          </thead>
          <tbody>
            {HOLDINGS.map((h) => (
              <tr key={h.symbol} className="border-t">
                <td className="px-4 py-3 font-semibold">{h.symbol}</td>
                <td className="px-4 py-3 whitespace-nowrap">{h.name}</td>
                <td className="px-4 py-3 text-right">{h.shares}</td>
                <td className="px-4 py-3 text-right">{fmt(h.price)}</td>
                <td className="px-4 py-3 text-right">{fmt(h.shares * h.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
