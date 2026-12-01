type StockProps = {
  symbol: string;
  name: string;
  price: string;
  change: string;
};

export default function StockCard({ symbol, name, price, change }: StockProps) {
  const up = change.startsWith("+");
  return (
    <div className="rounded-2xl bg-[var(--surface-1)] p-4">
      <div className="truncate text-sm text-[var(--muted)]">{name}</div>
      <div className="mt-2 flex items-baseline justify-between gap-3">
        <div>
          <div className="text-lg font-semibold">{symbol}</div>
          <div className="text-sm text-[var(--muted)]">{price}</div>
        </div>
        <div className={`text-sm font-semibold ${up ? "text-[var(--up)]" : "text-[var(--down)]"}`}>{change}</div>
      </div>
    </div>
  );
}
