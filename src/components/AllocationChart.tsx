import { useState } from 'react'
import { usd } from '@/lib/format'

type Slice = { label: string; value: number; pct: number }

export const SLICE_COLORS = ['#0f3a6b', '#1f78c8', '#5fb3e8', '#e0a43a', '#9aa6b2']

export default function AllocationChart({ data }: { data: Slice[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const size = 200
  const r = 80
  const stroke = 28
  const c = 2 * Math.PI * r
  const offsets = data.map((_, i) => data.slice(0, i).reduce((a, d) => a + (d.pct / 100) * c, 0))
  const active = hover !== null ? data[hover] : null
  const total = data.reduce((a, d) => a + d.value, 0)

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row lg:flex-col">
      <svg viewBox={`0 0 ${size} ${size}`} className="h-48 w-48 shrink-0" role="img" aria-label="Asset allocation donut chart">
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          {data.map((d, i) => {
            const len = (d.pct / 100) * c
            return (
              <circle
                key={d.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={SLICE_COLORS[i % SLICE_COLORS.length]}
                strokeWidth={hover === i ? stroke + 6 : stroke}
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={-offsets[i]}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                className="cursor-pointer transition-all"
              />
            )
          })}
        </g>
        <text x="50%" y="46%" textAnchor="middle" className="fill-slate-500 text-[11px]">
          {active ? active.label : 'Total'}
        </text>
        <text x="50%" y="58%" textAnchor="middle" className="fill-slate-900 text-[15px] font-semibold">
          {active ? `${active.pct.toFixed(1)}%` : usd(total, 0)}
        </text>
      </svg>
      <ul className="w-full space-y-2 text-sm">
        {data.map((d, i) => (
          <li
            key={d.label}
            className={`flex items-center justify-between gap-3 rounded px-2 py-1 ${hover === i ? 'bg-slate-50' : ''}`}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          >
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm" style={{ background: SLICE_COLORS[i % SLICE_COLORS.length] }} />
              {d.label}
            </span>
            <span className="tabular-nums text-slate-600">
              {d.pct.toFixed(1)}% <span className="hidden text-slate-400 sm:inline">· {usd(d.value, 0)}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
