import { useCallback, useEffect, useState } from 'react'

// Small fetch hook with loading/error state and a retry. Replace with SWR or
// React Query if the app grows.
export function useFetch<T>(url: string) {
  const [data, setData] = useState<T | undefined>(undefined)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed (${res.status})`)
        return res.json() as Promise<T>
      })
      .then((json) => setData(json))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Something went wrong')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [url, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  return { data, error, loading, retry }
}
