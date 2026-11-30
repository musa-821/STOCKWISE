import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../utils/api'
import { calcInventory, summarize } from '../utils/calcInventory'

const empty = { products: [], purchases: [], sales: [], adjustments: [], expenses: [] }

export default function useShopData() {
  const [data, setData] = useState(empty)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const [products, purchases, sales, adjustments, expenses] = await Promise.all([
        api.products.list(),
        api.purchases.list(),
        api.sales.list(),
        api.adjustments.list(),
        api.expenses.list(),
      ])
      setData({ products, purchases, sales, adjustments, expenses })
      setError('')
    } catch {
      setError('Cannot reach the data server. Start it with npm start.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const rows = useMemo(
    () => calcInventory(data.products, data.purchases, data.sales, data.adjustments),
    [data]
  )
  const activeRows = useMemo(() => rows.filter((r) => !r.archived), [rows])
  const totals = useMemo(() => summarize(rows, data.expenses), [rows, data.expenses])

  return { ...data, rows, activeRows, totals, loading, error, reload: load }
}
