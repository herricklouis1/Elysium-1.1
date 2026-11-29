type Props = {
  label: string
  value: string
  sub?: string
  subTone?: 'gain' | 'loss' | 'muted'
}

export default function StatCard({ label, value, sub, subTone = 'muted' }: Props) {
  const toneClass = subTone === 'gain' ? 'text-gain' : subTone === 'loss' ? 'text-loss' : 'text-slate-500'
  return (
    <div className="card p-5">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{value}</div>
      {sub && <div className={`mt-1 text-sm font-medium tabular-nums ${toneClass}`}>{sub}</div>}
    </div>
  )
}
