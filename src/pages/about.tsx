import Link from 'next/link'
import Seo from '@/components/Seo'

const STACK = [
  ['Next.js 14', 'Pages Router, API routes and static generation'],
  ['TypeScript', 'Strictly typed data models and components'],
  ['Tailwind CSS', 'Utility-first styling with a small design system'],
  ['SVG charts', 'Hand-built, dependency-free performance and allocation charts'],
]

export default function About() {
  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <Seo title="About" description="About the Elysium project." />
      <section>
        <h1 className="text-3xl font-bold text-slate-900">About Elysium</h1>
        <p className="mt-4 text-lg text-slate-600">
          Elysium is a financial web application prototype. It shows how a brokerage-style
          dashboard can present complex account information — balances, performance, allocation, holdings and
          activity — in a way that is clear and calm to read.
        </p>
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-semibold text-slate-900">Design principles</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-600">
          <li><strong>Clarity first.</strong> Numbers are tabular, gains and losses are colour-coded, and every figure has a label.</li>
          <li><strong>Composable components.</strong> Cards, charts and tables are reusable building blocks.</li>
          <li><strong>Resilient states.</strong> Every data view has loading, empty and error states.</li>
          <li><strong>Responsive.</strong> Layouts adapt from phone to wide desktop.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-slate-900">Technology</h2>
        <dl className="mt-3 grid gap-4 sm:grid-cols-2">
          {STACK.map(([k, v]) => (
            <div key={k} className="card p-4">
              <dt className="font-semibold text-slate-900">{k}</dt>
              <dd className="mt-1 text-sm text-slate-500">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-xl bg-amber-50 p-5 text-sm text-amber-800">
        <strong>Disclaimer:</strong> This is a demonstration project. All accounts, prices and transactions are
        fictional and nothing on this site is investment advice.
      </section>

      <div>
        <Link href="/login?demo=1" className="btn-primary">Explore the demo</Link>
      </div>
    </div>
  )
}
