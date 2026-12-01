import { Head, Html, Main, NextScript } from 'next/document'
import { themeScript } from '../components/ThemeToggle'

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta name="description" content="Elysium Finance: a prototype investment dashboard." />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
