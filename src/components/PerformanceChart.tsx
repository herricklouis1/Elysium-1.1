import { useMemo, useState } from 'react'
import type { PerformancePoint } from '@/lib/types'
import { pct, shortDate, signedUsd, tone, usd } from '@/lib/format'

const RANGES = [
  { key: '1M', days: 30 },
  { key: '3M', days: 91 },
  { key: '6M', days: 182 },
  { key: '1Y', days: 366 },
] as const

export default function PerformanceChart({ data }: { data: PerformancePoint[] }) {
  const [range, setRange] = useState<(typeof RANGES)[number]['key']>('6M')
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const points = useMemo(() => {
    const days = RANGES.find((r) => r.key === range)!.days
    return data.slice(-days)
  }, [data, range])

  const W = 640
  const H = 240
  const pad = { t: 12, r: 12, b: 24, l: 12 }
  const values = points.map((p) => p.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const x = (i: number) => pad.l + (i / (points.length - 1)) * (W - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - (v - min) / span) * (H - pad.t - pad.b)

  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')
  const area = `${line} L${x(points.length - 1)},${H - pad.b} L${x(0)},${H - pad.b} Z`

  const first = points[0].value
  const last = points[points.length - 1].value
  const change = last - first
  const changePct = (change / first) * 100
  const up = change >= 0
  const color = up ? '#0f8a4b' : '#c62828'

  const hovered = hoverIdx !== null ? points[hoverIdx] : null

  function onMove(e: React.MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const rel = ((e.clientX - rect.left) / rect.width) * W
    const i = Math.round(((rel - pad.l) / (W - pad.l - pad.r)) * (points.length - 1))
    setHoverIdx(Math.max(0, Math.min(points.length - 1, i)))
  }

  const ticks = [0, Math.floor(points.length / 2), points.length - 1]

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-2xl font-bold tabular-nums text-slate-900">{usd(hovered ? hovered.value : last)}</div>
          <div className={`text-sm font-medium tabular-nums ${tone(change)}`}>
            {hovered ? shortDate(hovered.date) : `${signedUsd(change)} (${pct(changePct)}) past ${range}`}
          </div>
        </div>
        <div className="inline-flex rounded-md border border-slate-200 p-0.5" role="tablist" aria-label="Time range">
          {RANGES.map((r) => (
            <button
              key={r.key}
              role="tab"
              aria-selected={range === r.key}
              onClick={() => setRange(r.key)}
              className={`rounded px-3 py-1 text-xs font-medium ${range === r.key ? 'bg-brand-700 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              {r.key}
            </button>
          ))}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-4 h-60 w-full touch-none"
        preserveAspectRatio="none"
        onMouseMove={onMove}
        onMouseLeave={() => setHoverIdx(null)}
        role="img"
        aria-label={`Portfolio value over the past ${range}`}
      >
        <defs>
          <linearGradient id="perfFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.18" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={pad.l} x2={W - pad.r} y1={pad.t + f * (H - pad.t - pad.b)} y2={pad.t + f * (H - pad.t - pad.b)} stroke="#e2e8f0" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
        ))}
        <path d={area} fill="url(#perfFill)" />
        <path d={line} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        {hoverIdx !== null && (
          <>
            <line x1={x(hoverIdx)} x2={x(hoverIdx)} y1={pad.t} y2={H - pad.b} stroke="#94a3b8" vectorEffect="non-scaling-stroke" />
            <circle cx={x(hoverIdx)} cy={y(points[hoverIdx].value)} r="4" fill={color} stroke="white" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </>
        )}
      </svg>
      <div className="mt-1 flex justify-between text-xs text-slate-400">
        {ticks.map((t) => <span key={t}>{shortDate(points[t].date)}</span>)}
      </div>
    </div>
  )
}
