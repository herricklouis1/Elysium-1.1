import type { Holding, PerformancePoint, Portfolio, PortfolioSummary, Transaction } from './types'

// Mock data for the prototype. Swap these functions for real API or database
// calls later; the pages only depend on the shapes in ./types.

export const holdings: Holding[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', assetClass: 'US Stocks', shares: 85, price: 178.34, costBasis: 11900, dayChangePct: 1.12 },
  { symbol: 'MSFT', name: 'Microsoft Corp.', assetClass: 'US Stocks', shares: 40, price: 372.5, costBasis: 12400, dayChangePct: 0.64 },
  { symbol: 'GOOG', name: 'Alphabet Inc.', assetClass: 'US Stocks', shares: 60, price: 130.22, costBasis: 8100, dayChangePct: -0.45 },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', assetClass: 'US Stocks', shares: 75, price: 99.88, costBasis: 8250, dayChangePct: 0.32 },
  { symbol: 'VXUS', name: 'Total Intl Stock ETF', assetClass: 'International', shares: 210, price: 57.9, costBasis: 11800, dayChangePct: -0.18 },
  { symbol: 'BND', name: 'Total Bond Market ETF', assetClass: 'Bonds', shares: 260, price: 72.15, costBasis: 19500, dayChangePct: 0.05 },
  { symbol: 'VNQ', name: 'Real Estate ETF', assetClass: 'Real Estate', shares: 90, price: 84.4, costBasis: 7900, dayChangePct: -0.71 },
]

export const cash = 18250.0

export const transactions: Transaction[] = [
  { id: 't1', date: '2026-11-28', type: 'Dividend', symbol: 'MSFT', description: 'Quarterly dividend', amount: 30.0 },
  { id: 't2', date: '2026-11-24', type: 'Buy', symbol: 'AAPL', description: 'Bought 10 shares', amount: -1762.4 },
  { id: 't3', date: '2026-11-18', type: 'Deposit', description: 'Transfer from checking', amount: 5000.0 },
  { id: 't4', date: '2026-11-12', type: 'Sell', symbol: 'GOOG', description: 'Sold 15 shares', amount: 1951.5 },
  { id: 't5', date: '2026-11-05', type: 'Dividend', symbol: 'BND', description: 'Monthly dividend', amount: 52.36 },
  { id: 't6', date: '2026-10-30', type: 'Buy', symbol: 'VXUS', description: 'Bought 50 shares', amount: -2860.0 },
  { id: 't7', date: '2026-10-21', type: 'Withdrawal', description: 'Transfer to checking', amount: -1500.0 },
  { id: 't8', date: '2026-10-15', type: 'Buy', symbol: 'VNQ', description: 'Bought 20 shares', amount: -1702.2 },
  { id: 't9', date: '2026-10-02', type: 'Dividend', symbol: 'VXUS', description: 'Quarterly dividend', amount: 118.44 },
  { id: 't10', date: '2026-09-25', type: 'Deposit', description: 'Transfer from checking', amount: 2500.0 },
]

export function marketValue(h: Holding): number {
  return h.shares * h.price
}

export function computeSummary(list: Holding[] = holdings, cashBalance: number = cash): PortfolioSummary {
  const invested = list.reduce((sum, h) => sum + marketValue(h), 0)
  const cost = list.reduce((sum, h) => sum + h.costBasis, 0)
  const dayChange = list.reduce((sum, h) => {
    const value = marketValue(h)
    const prev = value / (1 + h.dayChangePct / 100)
    return sum + (value - prev)
  }, 0)
  const totalValue = invested + cashBalance
  return {
    totalValue,
    dayChange,
    dayChangePct: (dayChange / (totalValue - dayChange)) * 100,
    totalGain: invested - cost,
    totalGainPct: cost === 0 ? 0 : ((invested - cost) / cost) * 100,
    cash: cashBalance,
  }
}

// Deterministic pseudo-random series so server and client render the same chart.
export function performanceSeries(endValue: number, days = 180, endDate = '2026-12-01', seedInit = 42): PerformancePoint[] {
  let seed = seedInit
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  const steps: number[] = []
  for (let i = 0; i < days; i++) steps.push((rand() - 0.47) * 0.012)
  // Walk backwards from the current value so the last point matches the summary.
  const values = new Array<number>(days)
  values[days - 1] = endValue
  for (let i = days - 2; i >= 0; i--) values[i] = values[i + 1] / (1 + steps[i + 1])
  const end = new Date(endDate + 'T00:00:00Z')
  return values.map((value, i) => {
    const d = new Date(end)
    d.setUTCDate(end.getUTCDate() - (days - 1 - i))
    return { date: d.toISOString().slice(0, 10), value: Math.round(value * 100) / 100 }
  })
}

export type Quote = {
  symbol: string
  name: string
  price: number
  dayChangePct: number
  sector: string
  marketCap: string
  peRatio: number | null
  dividendYield: number | null
  description: string
}

// Market universe: every held symbol plus a few extras for the watchlist.
export const quotes: Quote[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 178.34, dayChangePct: 1.12, sector: 'Technology', marketCap: '$2.8T', peRatio: 29.1, dividendYield: 0.55, description: 'Designs consumer electronics, software and services, including iPhone, Mac and its services platform.' },
  { symbol: 'MSFT', name: 'Microsoft Corp.', price: 372.5, dayChangePct: 0.64, sector: 'Technology', marketCap: '$2.8T', peRatio: 35.4, dividendYield: 0.8, description: 'Develops software, cloud infrastructure and devices, including Windows, Office and Azure.' },
  { symbol: 'GOOG', name: 'Alphabet Inc.', price: 130.22, dayChangePct: -0.45, sector: 'Communication Services', marketCap: '$1.6T', peRatio: 24.8, dividendYield: null, description: 'Parent of Google, operating search, advertising, YouTube, Android and cloud services.' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 99.88, dayChangePct: 0.32, sector: 'Consumer Discretionary', marketCap: '$1.0T', peRatio: 58.2, dividendYield: null, description: 'Operates e-commerce marketplaces, logistics and the AWS cloud platform.' },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 467.65, dayChangePct: 2.08, sector: 'Technology', marketCap: '$1.2T', peRatio: 61.3, dividendYield: 0.03, description: 'Designs GPUs and accelerated computing platforms for gaming, data centers and AI.' },
  { symbol: 'TSLA', name: 'Tesla Inc.', price: 234.3, dayChangePct: -1.37, sector: 'Consumer Discretionary', marketCap: '$745B', peRatio: 66.9, dividendYield: null, description: 'Manufactures electric vehicles, batteries and energy storage systems.' },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.', price: 156.12, dayChangePct: 0.21, sector: 'Financials', marketCap: '$450B', peRatio: 9.6, dividendYield: 2.7, description: 'Provides consumer and commercial banking, investment banking and asset management.' },
  { symbol: 'VXUS', name: 'Total Intl Stock ETF', price: 57.9, dayChangePct: -0.18, sector: 'ETF · International equity', marketCap: '$70B AUM', peRatio: null, dividendYield: 3.1, description: 'Broad index fund tracking stocks in developed and emerging markets outside the US.' },
  { symbol: 'BND', name: 'Total Bond Market ETF', price: 72.15, dayChangePct: 0.05, sector: 'ETF · US bonds', marketCap: '$100B AUM', peRatio: null, dividendYield: 3.4, description: 'Index fund tracking the investment-grade US bond market.' },
  { symbol: 'VNQ', name: 'Real Estate ETF', price: 84.4, dayChangePct: -0.71, sector: 'ETF · Real estate', marketCap: '$32B AUM', peRatio: null, dividendYield: 4.0, description: 'Index fund tracking US real estate investment trusts (REITs).' },
]

export function getQuote(symbol: string): Quote | undefined {
  return quotes.find((q) => q.symbol === symbol.toUpperCase())
}

function symbolSeed(symbol: string): number {
  let h = 7
  for (const ch of symbol) h = (h * 31 + ch.charCodeAt(0)) % 2147483647
  return h || 1
}

export function priceHistory(symbol: string, price: number): PerformancePoint[] {
  return performanceSeries(price, 180, '2026-12-01', symbolSeed(symbol))
}

export function getPortfolio(): Portfolio {
  const summary = computeSummary()
  return { summary, holdings, performance: performanceSeries(summary.totalValue) }
}
