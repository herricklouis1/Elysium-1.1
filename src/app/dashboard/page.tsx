import type { Metadata } from "next";
import StockCard from "@/components/StockCard";

export const metadata: Metadata = { title: "Dashboard" };

// Carried over from the original Elysium MVP home page. These figures are
// placeholders until a market data / brokerage API is connected.
const SNAPSHOT = [
  { symbol: "AAPL", name: "Apple Inc.", price: "$178.34", change: "+1.12%" },
  { symbol: "GOOG", name: "Alphabet", price: "$130.22", change: "-0.45%" },
  { symbol: "AMZN", name: "Amazon", price: "$99.88", change: "+0.32%" },
];

export default function Dashboard() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-16 pt-6 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-4xl md:text-6xl">
          Your <span className="text-[var(--accent)]">dashboard</span>
        </h1>
        <span className="rounded-full bg-[var(--surface-2)] px-3 py-1 text-xs font-semibold text-[var(--muted)]">
          Demo data, not live prices
        </span>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        <section className="md:col-span-2">
          <h2 className="mb-4 text-lg font-bold">Market snapshot</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {SNAPSHOT.map((s) => (
              <StockCard key={s.symbol} {...s} />
            ))}
          </div>
        </section>

        <aside className="rounded-2xl bg-[var(--surface-1)] p-5">
          <h2 className="font-semibold">Account summary</h2>
          <div className="mt-4 text-sm text-[var(--muted)]">Total balance</div>
          <div className="text-3xl font-bold">$124,382.50</div>
          <div className="mt-2 text-sm font-semibold text-[var(--up)]">+0.8% today</div>
        </aside>
      </div>
    </div>
  );
}
