export type AssetClass = 'US Stocks' | 'International' | 'Bonds' | 'Cash' | 'Real Estate'

export type Holding = {
  symbol: string
  name: string
  assetClass: AssetClass
  shares: number
  price: number
  costBasis: number // total cost for the position
  dayChangePct: number
}

export type TransactionType = 'Buy' | 'Sell' | 'Dividend' | 'Deposit' | 'Withdrawal'

export type Transaction = {
  id: string
  date: string // ISO date (YYYY-MM-DD)
  type: TransactionType
  symbol?: string
  description: string
  amount: number // positive = cash in, negative = cash out
}

export type PerformancePoint = {
  date: string // ISO date
  value: number
}

export type PortfolioSummary = {
  totalValue: number
  dayChange: number
  dayChangePct: number
  totalGain: number
  totalGainPct: number
  cash: number
}

export type Portfolio = {
  summary: PortfolioSummary
  holdings: Holding[]
  performance: PerformancePoint[]
}
