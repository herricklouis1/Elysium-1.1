type StockProps = {
  symbol: string,
  name: string,
  price: string,
  change: string
}

export default function StockCard({ symbol, name, price, change }: StockProps) {
  const up = change.startsWith('+')
  return (
    <div className="bg-surface rounded-lg shadow p-4 hover:shadow-md transition-shadow">
      <div className="text-sm text-muted">{name}</div>
      <div className="flex items-baseline justify-between mt-2">
        <div>
          <div className="text-lg font-semibold">{symbol}</div>
          <div className="text-sm text-muted">{price}</div>
        </div>
        <div className={`text-sm font-medium ${up ? 'text-green-600' : 'text-red-600'}`}>{change}</div>
      </div>
    </div>
  )
}
