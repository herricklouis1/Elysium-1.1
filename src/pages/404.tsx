import Head from 'next/head'
import Link from 'next/link'

export default function NotFound() {
  return (
    <>
      <Head><title>Page not found · Elysium Finance</title></Head>
      <div className="text-center mt-16">
        <h1 className="text-3xl font-bold text-fidelity">Page not found</h1>
        <p className="mt-2 text-slate-500">The page you&apos;re looking for doesn&apos;t exist.</p>
        <Link href="/" className="inline-block mt-6 px-4 py-2 bg-fidelity text-white rounded">Back to home</Link>
      </div>
    </>
  )
}
