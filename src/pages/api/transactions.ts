import type { NextApiRequest, NextApiResponse } from 'next'
import { transactions } from '../../lib/mockData'
import type { Transaction } from '../../lib/types'

export default function handler(req: NextApiRequest, res: NextApiResponse<Transaction[] | { error: string }>) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  const type = typeof req.query.type === 'string' ? req.query.type : undefined
  const list = type ? transactions.filter((t) => t.type === type) : transactions
  res.status(200).json(list)
}
