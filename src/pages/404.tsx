import Link from 'next/link'
import Seo from '@/components/Seo'

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <Seo title="Page not found" />
      <p className="text-sm font-semibold text-brand-600">404</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-2 text-slate-500">The page you’re looking for doesn’t exist or has moved.</p>
      <Link href="/" className="btn-primary mt-6">Back to home</Link>
    </div>
  )
}
