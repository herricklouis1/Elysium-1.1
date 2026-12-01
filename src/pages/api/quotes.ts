import type { NextApiRequest, NextApiResponse } from 'next'
import { FEATURED, INDICES, WATCHLIST } from '@/lib/data'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  res.status(200).json({ indices: INDICES, featured: FEATURED, watchlist: WATCHLIST })
}
