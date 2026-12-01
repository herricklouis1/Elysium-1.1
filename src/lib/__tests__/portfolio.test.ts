import { describe, expect, it } from 'vitest'
import { allocation } from '../../components/AllocationChart'
import { formatCurrency, formatPercent, formatSignedCurrency, changeColor } from '../format'
import { computeSummary, getQuote, holdings, marketValue, performanceSeries, priceHistory, quotes } from '../mockData'
import type { Holding } from '../types'

const h = (over: Partial<Holding>): Holding => ({
  symbol: 'X', name: 'X', assetClass: 'US Stocks', shares: 10, price: 10, costBasis: 80, dayChangePct: 0, ...over,
})

describe('computeSummary', () => {
  it('adds invested value and cash', () => {
    const s = computeSummary([h({ shares: 10, price: 10 })], 50)
    expect(s.totalValue).toBe(150)
    expect(s.cash).toBe(50)
  })

  it('computes gain against cost basis', () => {
    const s = computeSummary([h({ shares: 10, price: 10, costBasis: 80 })], 0)
    expect(s.totalGain).toBe(20)
    expect(s.totalGainPct).toBeCloseTo(25)
  })

  it('derives day change from each position’s percent move', () => {
    // 110 today after a +10% day means 100 yesterday: +10 change.
    const s = computeSummary([h({ shares: 1, price: 110, dayChangePct: 10 })], 0)
    expect(s.dayChange).toBeCloseTo(10)
    expect(s.dayChangePct).toBeCloseTo(10)
  })

  it('handles an empty portfolio without dividing by zero', () => {
    const s = computeSummary([], 0)
    expect(s.totalValue).toBe(0)
    expect(Number.isFinite(s.totalGainPct)).toBe(true)
  })
})

describe('allocation', () => {
  it('sums to 100% including cash, largest first', () => {
    const slices = allocation(holdings, 18250)
    const total = slices.reduce((a, s) => a + s.pct, 0)
    expect(total).toBeCloseTo(100)
    for (let i = 1; i < slices.length; i++) expect(slices[i - 1].value).toBeGreaterThanOrEqual(slices[i].value)
  })

  it('omits cash when there is none', () => {
    expect(allocation([h({})], 0).map((s) => s.label)).toEqual(['US Stocks'])
  })
})

describe('performanceSeries', () => {
  it('ends exactly at the current value and is deterministic', () => {
    const a = performanceSeries(1000, 30)
    expect(a).toHaveLength(30)
    expect(a[29].value).toBe(1000)
    expect(a[29].date).toBe('2026-12-01')
    expect(performanceSeries(1000, 30)).toEqual(a)
  })

  it('gives different symbols different histories', () => {
    expect(priceHistory('AAPL', 100)).not.toEqual(priceHistory('MSFT', 100))
  })
})

describe('quotes', () => {
  it('covers every held symbol with a matching price', () => {
    for (const held of holdings) expect(getQuote(held.symbol)?.price).toBe(held.price)
  })

  it('looks symbols up case-insensitively', () => {
    expect(getQuote('aapl')?.symbol).toBe('AAPL')
    expect(getQuote('NOPE')).toBeUndefined()
  })

  it('has unique symbols', () => {
    expect(new Set(quotes.map((q) => q.symbol)).size).toBe(quotes.length)
  })
})

describe('format', () => {
  it('formats currency and signs', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50')
    expect(formatSignedCurrency(-5)).toBe('-$5.00')
    expect(formatSignedCurrency(5)).toBe('+$5.00')
    expect(formatPercent(1.234)).toBe('+1.23%')
    expect(formatPercent(-0.5)).toBe('-0.50%')
  })

  it('colors gains, losses and flat', () => {
    expect(changeColor(1)).toBe('text-green-600')
    expect(changeColor(-1)).toBe('text-red-600')
    expect(changeColor(0)).toBe('text-muted')
  })

  it('values a holding as shares times price', () => {
    expect(marketValue(h({ shares: 3, price: 2.5 }))).toBe(7.5)
  })
})
