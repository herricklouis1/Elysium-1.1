import Head from 'next/head'

export default function Seo({ title, description }: { title: string; description?: string }) {
  const full = title === 'Elysium' ? title : `${title} · Elysium`
  return (
    <Head>
      <title>{full}</title>
      <meta name="description" content={description ?? 'Elysium — a clean, modern portfolio dashboard prototype.'} />
    </Head>
  )
}
