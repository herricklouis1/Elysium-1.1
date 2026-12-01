import Head from 'next/head'

export default function About() {
  return (
    <>
      <Head><title>About · Elysium Finance</title></Head>
      <div className="max-w-3xl">
        <h1 className="text-2xl font-bold">About Elysium</h1>
        <p className="mt-4 text-slate-600">
          Elysium Finance is a clean, professional financial portal prototype — a foundation for
          investment dashboards, portfolio analytics, and account management tools.
        </p>
        <p className="mt-4 text-slate-600">
          Market prices and account figures shown on this site are sample data for demonstration only.
        </p>
      </div>
    </>
  )
}
