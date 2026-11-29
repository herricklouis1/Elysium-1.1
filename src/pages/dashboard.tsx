import { useEffect, useState } from 'react'
import Link from 'next/link'
import Seo from '@/components/Seo'
import StatCard from '@/components/StatCard'
import PerformanceChart from '@/components/PerformanceChart'
import AllocationChart from '@/components/AllocationChart'
import HoldingsTable from '@/components/HoldingsTable'
import TransactionsTable from '@/components/TransactionsTable'
import Watchlist from '@/components/Watchlist'
import EmptyState from '@/components/EmptyState'
import { DashboardSkeleton } from '@/components/Skeleton'
import { useAuth } from '@/lib/auth'
import { WATCHLIST } from '@/lib/data'
import { pct, shortDate, signedUsd, usd } from '@/lib/format'
import type { Portfolio } from '@/lib/types'

export default function Dashboard() {
  const { user, ready } = useAuth()
  const [data, setData] = useState<Portfolio | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    let cancelled = false
    setError(null)
    fetch('/api/portfolio')
      .then((r) => {
        if (!r.ok) throw new Error(`Request failed (${r.status})`)
        return r.json()
      })
      .then((d: Portfolio) => !cancelled && setData(d))
      .catch((e: Error) => !cancelled && setError(e.message))
    return () => { cancelled = true }
  }, [user])

  if (!ready) return <DashboardSkeleton />

  if (!user) {
    return (
      <div className="mx-auto max-w-lg py-16">
        <Seo title="Dashboard" />
        <EmptyState
          title="Sign in to view your dashboard"
          message="Your portfolio, performance and activity appear here once you're signed in."
          action={<Link href="/login?next=/dashboard" className="btn-primary">Sign in</Link>}
        />
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-lg py-16">
        <Seo title="Dashboard" />
        <EmptyState
          title="We couldn't load your portfolio"
          message={error}
          action={<button className="btn-primary" onClick={() => location.reload()}>Try again</button>}
        />
      </div>
    )
  }

  if (!data) return <DashboardSkeleton />

  const t = data.totals
  return (
    <div className="space-y-6">
      <Seo title="Dashboard" />
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user.name}</h1>
          <p className="text-sm text-slate-500">
            {data.accountName} · {data.accountNumber} · as of {shortDate(data.asOf)}
          </p>
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">Demo data</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total account value" value={usd(t.totalValue)} sub={`${signedUsd(t.dayChange)} (${pct(t.dayChangePct)}) today`} subTone={t.dayChange >= 0 ? 'gain' : 'loss'} />
        <StatCard label="Invested" value={usd(t.marketValue)} sub={`${data.holdings.length} positions`} />
        <StatCard label="Total gain / loss" value={signedUsd(t.gain)} sub={pct(t.gainPct)} subTone={t.gain >= 0 ? 'gain' : 'loss'} />
        <StatCard label="Cash available" value={usd(data.cash)} sub={`${((data.cash / t.totalValue) * 100).toFixed(1)}% of account`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <h2 className="mb-3 text-lg font-semibold text-slate-900">Performance</h2>
          <PerformanceChart data={data.performance} />
        </section>
        <section className="card p-5">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Allocation</h2>
          <AllocationChart data={data.allocation} />
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <HoldingsTable rows={data.holdings} />
        </section>
        <section className="card p-5">
          <h2 className="mb-2 text-lg font-semibold text-slate-900">Watchlist</h2>
          <Watchlist items={WATCHLIST} />
        </section>
      </div>

      <section className="card p-5">
        <TransactionsTable rows={data.transactions} />
      </section>
    </div>
  )
}
