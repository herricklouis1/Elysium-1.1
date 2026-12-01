import type { Holding, Portfolio, PerformancePoint, Quote, Transaction, AssetClass } from './types'

// All figures are mock data for demonstration purposes only.

const HOLDINGS: Holding[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', assetClass: 'US Stocks', shares: 85, costBasis: 142.1, price: 189.84, dayChangePct: 1.12 },
  { symbol: 'MSFT', name: 'Microsoft Corp.', assetClass: 'US Stocks', shares: 40, costBasis: 281.5, price: 415.26, dayChangePct: 0.64 },
  { symbol: 'GOOGL', name: 'Alphabet Inc. Class A', assetClass: 'US Stocks', shares: 60, costBasis: 118.2, price: 165.31, dayChangePct: -0.45 },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', assetClass: 'US Stocks', shares: 55, costBasis: 128.75, price: 182.15, dayChangePct: 0.32 },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', assetClass: 'US Stocks', shares: 70, costBasis: 48.9, price: 121.4, dayChangePct: 2.41 },
  { symbol: 'VTI', name: 'Total Stock Market ETF', assetClass: 'US Stocks', shares: 90, costBasis: 205.3, price: 268.92, dayChangePct: 0.51 },
  { symbol: 'VXUS', name: 'Total International Stock ETF', assetClass: 'Intl Stocks', shares: 210, costBasis: 55.4, price: 61.18, dayChangePct: -0.22 },
  { symbol: 'BND', name: 'Total Bond Market ETF', assetClass: 'Bonds', shares: 180, costBasis: 76.8, price: 72.64, dayChangePct: 0.08 },
  { symbol: 'TIP', name: 'TIPS Bond ETF', assetClass: 'Bonds', shares: 60, costBasis: 112.4, price: 108.9, dayChangePct: 0.05 },
  { symbol: 'VNQ', name: 'Real Estate ETF', assetClass: 'Real Estate', shares: 75, costBasis: 92.3, price: 86.71, dayChangePct: -0.61 },
]

const CASH = 8420.55

const TRANSACTIONS: Transaction[] = [
  { id: 't18', date: '2026-11-25', type: 'Buy', symbol: 'NVDA', description: 'Bought NVIDIA Corp.', quantity: 10, price: 118.6, amount: -1186.0 },
  { id: 't17', date: '2026-11-20', type: 'Dividend', symbol: 'VTI', description: 'Dividend received', amount: 81.45 },
  { id: 't16', date: '2026-11-15', type: 'Deposit', description: 'Electronic funds transfer', amount: 2500.0 },
  { id: 't15', date: '2026-11-08', type: 'Sell', symbol: 'TSLA', description: 'Sold Tesla Inc.', quantity: 12, price: 251.2, amount: 3014.4 },
  { id: 't14', date: '2026-11-01', type: 'Dividend', symbol: 'BND', description: 'Dividend received', amount: 42.12 },
  { id: 't13', date: '2026-10-28', type: 'Buy', symbol: 'VXUS', description: 'Bought Total International Stock ETF', quantity: 30, price: 60.4, amount: -1812.0 },
  { id: 't12', date: '2026-10-15', type: 'Deposit', description: 'Electronic funds transfer', amount: 2500.0 },
  { id: 't11', date: '2026-10-10', type: 'Dividend', symbol: 'AAPL', description: 'Dividend received', amount: 21.25 },
  { id: 't10', date: '2026-10-02', type: 'Buy', symbol: 'MSFT', description: 'Bought Microsoft Corp.', quantity: 5, price: 405.1, amount: -2025.5 },
  { id: 't9', date: '2026-09-30', type: 'Withdrawal', description: 'Transfer to checking', amount: -1000.0 },
  { id: 't8', date: '2026-09-15', type: 'Deposit', description: 'Electronic funds transfer', amount: 2500.0 },
  { id: 't7', date: '2026-09-12', type: 'Buy', symbol: 'BND', description: 'Bought Total Bond Market ETF', quantity: 40, price: 72.9, amount: -2916.0 },
  { id: 't6', date: '2026-09-01', type: 'Dividend', symbol: 'VNQ', description: 'Dividend received', amount: 63.0 },
  { id: 't5', date: '2026-08-22', type: 'Buy', symbol: 'AMZN', description: 'Bought Amazon.com Inc.', quantity: 15, price: 176.3, amount: -2644.5 },
  { id: 't4', date: '2026-08-15', type: 'Deposit', description: 'Electronic funds transfer', amount: 2500.0 },
  { id: 't3', date: '2026-08-05', type: 'Sell', symbol: 'GOOGL', description: 'Sold Alphabet Inc. Class A', quantity: 10, price: 161.8, amount: 1618.0 },
  { id: 't2', date: '2026-07-21', type: 'Buy', symbol: 'TIP', description: 'Bought TIPS Bond ETF', quantity: 20, price: 109.5, amount: -2190.0 },
  { id: 't1', date: '2026-07-15', type: 'Deposit', description: 'Electronic funds transfer', amount: 2500.0 },
]

export const WATCHLIST: Quote[] = [
  { symbol: 'TSLA', name: 'Tesla Inc.', price: 248.5, changePct: -1.84 },
  { symbol: 'META', name: 'Meta Platforms', price: 512.3, changePct: 0.97 },
  { symbol: 'JPM', name: 'JPMorgan Chase', price: 201.77, changePct: 0.35 },
  { symbol: 'KO', name: 'Coca-Cola Co.', price: 62.4, changePct: -0.12 },
  { symbol: 'DIS', name: 'Walt Disney Co.', price: 96.85, changePct: 1.42 },
]

export const INDICES: Quote[] = [
  { symbol: 'S&P 500', name: 'S&P 500 Index', price: 5842.31, changePct: 0.42 },
  { symbol: 'NASDAQ', name: 'Nasdaq Composite', price: 18521.6, changePct: 0.71 },
  { symbol: 'DOW', name: 'Dow Jones Industrial', price: 42110.4, changePct: -0.08 },
  { symbol: '10Y', name: 'US 10-Year Treasury', price: 4.21, changePct: -0.9 },
]

export const FEATURED: Quote[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 189.84, changePct: 1.12 },
  { symbol: 'GOOGL', name: 'Alphabet', price: 165.31, changePct: -0.45 },
  { symbol: 'AMZN', name: 'Amazon', price: 182.15, changePct: 0.32 },
  { symbol: 'NVDA', name: 'NVIDIA', price: 121.4, changePct: 2.41 },
]

// Deterministic pseudo-random generator so server and client renders match.
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function buildPerformance(endValue: number, days: number): PerformancePoint[] {
  const rand = seeded(42)
  const raw: number[] = [1]
  for (let i = 1; i < days; i++) {
    const drift = 0.00045
    const shock = (rand() - 0.5) * 0.022
    raw.push(raw[i - 1] * (1 + drift + shock))
  }
  const scale = endValue / raw[raw.length - 1]
  const end = new Date('2026-11-27T00:00:00Z')
  return raw.map((v, i) => {
    const d = new Date(end)
    d.setUTCDate(end.getUTCDate() - (days - 1 - i))
    return { date: d.toISOString().slice(0, 10), value: Math.round(v * scale * 100) / 100 }
  })
}

export function getPortfolio(): Portfolio {
  const rows = HOLDINGS.map((h) => {
    const marketValue = h.shares * h.price
    const cost = h.shares * h.costBasis
    const prevValue = marketValue / (1 + h.dayChangePct / 100)
    return {
      ...h,
      marketValue,
      gain: marketValue - cost,
      gainPct: ((marketValue - cost) / cost) * 100,
      dayChange: marketValue - prevValue,
      weight: 0,
    }
  })

  const marketValue = rows.reduce((a, r) => a + r.marketValue, 0)
  const costBasis = rows.reduce((a, r) => a + r.shares * r.costBasis, 0)
  const dayChange = rows.reduce((a, r) => a + r.dayChange, 0)
  const totalValue = marketValue + CASH
  rows.forEach((r) => (r.weight = (r.marketValue / totalValue) * 100))

  const classes: AssetClass[] = ['US Stocks', 'Intl Stocks', 'Bonds', 'Real Estate', 'Cash']
  const allocation = classes
    .map((label) => {
      const value = label === 'Cash' ? CASH : rows.filter((r) => r.assetClass === label).reduce((a, r) => a + r.marketValue, 0)
      return { label, value, pct: (value / totalValue) * 100 }
    })
    .filter((a) => a.value > 0)

  return {
    accountName: 'Individual Brokerage',
    accountNumber: 'X••••4821',
    asOf: '2026-11-27',
    cash: CASH,
    holdings: rows.sort((a, b) => b.marketValue - a.marketValue),
    totals: {
      marketValue,
      totalValue,
      costBasis,
      gain: marketValue - costBasis,
      gainPct: ((marketValue - costBasis) / costBasis) * 100,
      dayChange,
      dayChangePct: (dayChange / (totalValue - dayChange)) * 100,
    },
    allocation,
    performance: buildPerformance(totalValue, 366),
    transactions: TRANSACTIONS,
  }
}
