export type AssetClass = 'US Stocks' | 'Intl Stocks' | 'Bonds' | 'Cash' | 'Real Estate'

export type Holding = {
  symbol: string
  name: string
  assetClass: AssetClass
  shares: number
  costBasis: number // per share
  price: number
  dayChangePct: number
}

export type HoldingRow = Holding & {
  marketValue: number
  gain: number
  gainPct: number
  weight: number
  dayChange: number
}

export type TransactionType = 'Buy' | 'Sell' | 'Dividend' | 'Deposit' | 'Withdrawal'

export type Transaction = {
  id: string
  date: string // YYYY-MM-DD
  type: TransactionType
  symbol?: string
  description: string
  quantity?: number
  price?: number
  amount: number // signed cash impact
}

export type PerformancePoint = { date: string; value: number }

export type Quote = {
  symbol: string
  name: string
  price: number
  changePct: number
}

export type Portfolio = {
  accountName: string
  accountNumber: string
  asOf: string
  cash: number
  holdings: HoldingRow[]
  totals: {
    marketValue: number
    totalValue: number
    costBasis: number
    gain: number
    gainPct: number
    dayChange: number
    dayChangePct: number
  }
  allocation: { label: AssetClass; value: number; pct: number }[]
  performance: PerformancePoint[]
  transactions: Transaction[]
}
