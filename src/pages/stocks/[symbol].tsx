import type { GetServerSideProps } from 'next'
import Head from 'next/head'
import Link from 'next/link'
import PerformanceChart from '../../components/PerformanceChart'
import { Card } from '../../components/ui'
import { changeColor, formatCurrency, formatPercent, formatSignedCurrency } from '../../lib/format'
import { getQuote, holdings, marketValue, priceHistory, type Quote } from '../../lib/mockData'
import type { Holding, PerformancePoint } from '../../lib/types'
import { useWatchlist } from '../../lib/useWatchlist'

type Props = { quote: Quote; history: PerformancePoint[]; position: Holding | null }

export const getServerSideProps: GetServerSideProps<Props> = async ({ params }) => {
  const symbol = String(params?.symbol ?? '')
  const quote = getQuote(symbol)
  if (!quote) return { notFound: true }
  if (symbol !== quote.symbol) return { redirect: { destination: `/stocks/${quote.symbol}`, permanent: false } }
  return {
    props: {
      quote,
      history: priceHistory(quote.symbol, quote.price),
      position: holdings.find((h) => h.symbol === quote.symbol) ?? null,
    },
  }
}

export default function StockPage({ quote, history, position }: Props) {
  const watch = useWatchlist()
  const watching = watch.has(quote.symbol)
  const stats = [
    { label: 'Sector', value: quote.sector },
    { label: 'Market cap', value: quote.marketCap },
    { label: 'P/E ratio', value: quote.peRatio?.toFixed(1) ?? '—' },
    { label: 'Dividend yield', value: quote.dividendYield != null ? `${quote.dividendYield.toFixed(2)}%` : '—' },
  ]

  return (
    <>
      <Head>
        <title>{`${quote.symbol} · Elysium Finance`}</title>
      </Head>
      <div className="space-y-6">
        <Link href="/dashboard" className="text-sm text-muted hover:text-ink">
          ← Back to dashboard
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">
              {quote.symbol} <span className="font-normal text-muted">· {quote.name}</span>
            </h1>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="text-3xl font-bold tabular-nums">{formatCurrency(quote.price)}</span>
              <span className={`font-medium ${changeColor(quote.dayChangePct)}`}>{formatPercent(quote.dayChangePct)} today</span>
            </div>
          </div>
          <button
            onClick={() => watch.toggle(quote.symbol)}
            aria-pressed={watching}
            disabled={!watch.ready}
            className={`rounded border px-4 py-2 text-sm ${watching ? 'bg-fidelity text-white border-fidelity' : 'bg-surface hover:bg-subtle'}`}
          >
            {watching ? '★ On watchlist' : '☆ Add to watchlist'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card title="Price history" className="lg:col-span-2">
            <PerformanceChart data={history} />
          </Card>
          <div className="space-y-6">
            <Card title="Key stats">
              <dl className="space-y-2 text-sm">
                {stats.map((s) => (
                  <div key={s.label} className="flex justify-between gap-4">
                    <dt className="text-muted">{s.label}</dt>
                    <dd className="font-medium text-right">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </Card>
            <Card title="Your position">
              {position ? (
                <PositionStats position={position} />
              ) : (
                <p className="text-sm text-muted">You don&apos;t own {quote.symbol}.</p>
              )}
            </Card>
          </div>
        </div>

        <Card title="About">
          <p className="text-sm text-muted">{quote.description}</p>
        </Card>
        <p className="text-xs text-muted">Demo data for illustration only. Not investment advice.</p>
      </div>
    </>
  )
}

function PositionStats({ position }: { position: Holding }) {
  const value = marketValue(position)
  const gain = value - position.costBasis
  const rows = [
    { label: 'Shares', value: String(position.shares) },
    { label: 'Market value', value: formatCurrency(value) },
    { label: 'Avg cost / share', value: formatCurrency(position.costBasis / position.shares) },
    { label: 'Total gain/loss', value: `${formatSignedCurrency(gain)} (${formatPercent((gain / position.costBasis) * 100)})`, color: changeColor(gain) },
  ]
  return (
    <dl className="space-y-2 text-sm">
      {rows.map((r) => (
        <div key={r.label} className="flex justify-between gap-4">
          <dt className="text-muted">{r.label}</dt>
          <dd className={`font-medium text-right tabular-nums ${r.color ?? ''}`}>{r.value}</dd>
        </div>
      ))}
    </dl>
  )
}
