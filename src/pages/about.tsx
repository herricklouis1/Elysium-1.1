import Head from 'next/head'
import Link from 'next/link'

const FEATURES = [
  { title: 'Portfolio overview', body: 'Balance, daily change, total gain/loss and available cash at a glance.' },
  { title: 'Performance & allocation', body: 'Interactive value chart with 1M/3M/6M ranges and an asset-class breakdown.' },
  { title: 'Holdings & activity', body: 'Sortable positions table and a filterable transaction history.' },
]

export default function About() {
  return (
    <>
      <Head>
        <title>About · Elysium Finance</title>
      </Head>
      <div className="max-w-3xl space-y-6">
        <h1 className="text-2xl font-bold">About Elysium</h1>
        <p className="text-muted">
          Elysium is a prototype investment dashboard built with Next.js, TypeScript and Tailwind CSS. It is a foundation for
          brokerage dashboards, wealth-management tools and portfolio trackers, with clean, neutral UI patterns and
          composable components.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-surface rounded-lg shadow p-4">
              <h2 className="font-semibold">{f.title}</h2>
              <p className="mt-1 text-sm text-muted">{f.body}</p>
            </div>
          ))}
        </div>
        <p className="rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
          All figures shown are demo data. Nothing here is investment advice.
        </p>
        <Link href="/dashboard" className="inline-block rounded bg-fidelity px-4 py-2 text-white hover:opacity-90">
          View the dashboard
        </Link>
      </div>
    </>
  )
}
