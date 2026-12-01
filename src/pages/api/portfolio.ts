import type { NextApiRequest, NextApiResponse } from 'next'
import { getPortfolio } from '@/lib/data'
import type { Portfolio } from '@/lib/types'

export default function handler(req: NextApiRequest, res: NextApiResponse<Portfolio | { error: string }>) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  res.setHeader('Cache-Control', 'no-store')
  res.status(200).json(getPortfolio())
}
