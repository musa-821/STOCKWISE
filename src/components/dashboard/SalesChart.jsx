import { useState } from 'react'
import BarTrend from '../charts/BarTrend'
import Chips from '../ui/Chips'

const views = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
]

export default function SalesChart({ days, weeks }) {
  const [view, setView] = useState('daily')
  const data = view === 'daily' ? days.slice(-7) : weeks

  return (
    <section className="bg-surface border border-line rounded-md p-4">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="text-sm font-medium">Sales</h2>
        <Chips label="Chart period" options={views} value={view} onChange={setView} />
      </div>

      {data.length === 0 ? (
        <p className="text-sm text-muted py-12 text-center">
          Weekly totals appear after 7 days of records.
        </p>
      ) : (
        <BarTrend data={data} />
      )}
    </section>
  )
}
