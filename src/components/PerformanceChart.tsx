import { useMemo, useState } from 'react'
import type { PerformancePoint } from '../lib/types'
import { changeColor, formatCurrency, formatDate, formatPercent } from '../lib/format'

const RANGES = [
  { key: '1M', days: 30 },
  { key: '3M', days: 90 },
  { key: '6M', days: 180 },
] as const

type RangeKey = (typeof RANGES)[number]['key']

const W = 600
const H = 200
const PAD = 8

export default function PerformanceChart({ data }: { data: PerformancePoint[] }) {
  const [range, setRange] = useState<RangeKey>('3M')
  const [hover, setHover] = useState<number | null>(null)

  const points = useMemo(() => {
    const days = RANGES.find((r) => r.key === range)!.days
    return data.slice(-days)
  }, [data, range])

  if (points.length < 2) return <p className="text-sm text-slate-500">Not enough data to chart.</p>

  const values = points.map((p) => p.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const x = (i: number) => PAD + (i / (points.length - 1)) * (W - PAD * 2)
  const y = (v: number) => PAD + (1 - (v - min) / span) * (H - PAD * 2)
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')
  const area = `${line} L${x(points.length - 1)},${H} L${x(0)},${H} Z`

  const first = points[0].value
  const last = points[points.length - 1].value
  const change = last - first
  const up = change >= 0
  const stroke = up ? '#16a34a' : '#dc2626'
  const active = hover !== null ? points[hover] : points[points.length - 1]

  function onMove(e: React.MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const rel = ((e.clientX - rect.left) / rect.width) * W
    const i = Math.round(((rel - PAD) / (W - PAD * 2)) * (points.length - 1))
    setHover(Math.max(0, Math.min(points.length - 1, i)))
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
        <div>
          <div className="text-2xl font-bold tabular-nums">{formatCurrency(active.value)}</div>
          <div className="text-sm text-slate-500">
            {formatDate(active.date)} ·{' '}
            <span className={changeColor(change)}>
              {formatPercent((change / first) * 100)} over {range}
            </span>
          </div>
        </div>
        <div className="inline-flex rounded border overflow-hidden text-sm" role="group" aria-label="Chart range">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              aria-pressed={range === r.key}
              className={`px-3 py-1 ${range === r.key ? 'bg-fidelity text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
            >
              {r.key}
            </button>
          ))}
        </div>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-48"
        preserveAspectRatio="none"
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
        role="img"
        aria-label={`Portfolio value over ${range}`}
      >
        <defs>
          <linearGradient id="perfFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={stroke} stopOpacity="0.18" />
            <stop offset="100%" stopColor={stroke} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#perfFill)" />
        <path d={line} fill="none" stroke={stroke} strokeWidth="2" vectorEffect="non-scaling-stroke" />
        {hover !== null && (
          <line x1={x(hover)} x2={x(hover)} y1={0} y2={H} stroke="#94a3b8" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
        )}
      </svg>
    </div>
  )
}
