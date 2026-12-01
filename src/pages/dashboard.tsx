import Head from 'next/head'
import AllocationChart from '../components/AllocationChart'
import HoldingsTable from '../components/HoldingsTable'
import PerformanceChart from '../components/PerformanceChart'
import SummaryCards from '../components/SummaryCards'
import TransactionsTable from '../components/TransactionsTable'
import Watchlist from '../components/Watchlist'
import { Card, ErrorState, Skeleton } from '../components/ui'
import { useFetch } from '../lib/useFetch'
import type { Portfolio, Transaction } from '../lib/types'

export default function Dashboard() {
  const portfolio = useFetch<Portfolio>('/api/portfolio')
  const txns = useFetch<Transaction[]>('/api/transactions')
  const p = portfolio.data

  return (
    <>
      <Head>
        <title>Dashboard · Elysium Finance</title>
      </Head>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted">Individual brokerage account · demo data</p>
        </div>

        {portfolio.error && <ErrorState message={`Couldn't load your portfolio: ${portfolio.error}`} onRetry={portfolio.retry} />}

        <SummaryCards summary={p?.summary} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card title="Performance" className="lg:col-span-2">
            {p ? <PerformanceChart data={p.performance} /> : <Skeleton className="h-60 w-full" />}
          </Card>
          <Card title="Allocation">
            {p ? <AllocationChart holdings={p.holdings} cash={p.summary.cash} /> : <Skeleton className="h-40 w-full" />}
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Holdings" className="lg:col-span-2">
          {p ? (
            <HoldingsTable holdings={p.holdings} />
          ) : (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-8 w-full" />
              ))}
            </div>
          )}
        </Card>
        <Card title="Watchlist">
          <Watchlist />
        </Card>
        </div>

        <Card title="Recent activity">
          {txns.error ? (
            <ErrorState message={`Couldn't load activity: ${txns.error}`} onRetry={txns.retry} />
          ) : txns.data ? (
            <TransactionsTable transactions={txns.data} />
          ) : (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-8 w-full" />
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  )
}
