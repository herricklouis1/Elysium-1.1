import '../styles/globals.css'
import type { AppProps } from 'next/app'
import Head from 'next/head'
import Header from '../components/Header'
import { AuthProvider } from '../lib/auth'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <AuthProvider>
      <Head>
        <title>Elysium Finance</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Elysium Finance — a clean, professional financial portal prototype." />
      </Head>
      <Header />
      <main className="max-w-7xl mx-auto p-4 sm:p-6">
        <Component {...pageProps} />
      </main>
    </AuthProvider>
  )
}
