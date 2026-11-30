import { useState } from 'react'
import Button from '../ui/Button'
import Chips from '../ui/Chips'
import EmptyState from '../ui/EmptyState'
import { addDays, formatDay } from '../../utils/dateHelpers'
import { downloadCsv } from '../../utils/exportCsv'
import { money } from '../../utils/format'

const LIMIT = 50
const options = [
  { value: 'day', label: 'Latest day' },
  { value: 'week', label: 'Last 7 days' },
  { value: 'all', label: 'All' },
]

export default function SalesHistory({ sales }) {
  const [period, setPeriod] = useState('day')

  if (sales.length === 0) {
    return <EmptyState title="No sales yet" text="Record the first sale above." />
  }

  // Periods end on the latest recorded sale, so the list is never empty because of the calendar.
  const latest = sales.reduce((max, s) => (s.date > max ? s.date : max), '')
  const from = period === 'day' ? latest : period === 'week' ? addDays(latest, -6) : ''
  const filtered = sales
    .filter((s) => s.date >= from)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)

  const revenue = filtered.reduce((t, s) => t + s.qty * s.sellPrice, 0)
  const profit = filtered.reduce((t, s) => t + s.qty * (s.sellPrice - s.unitCost), 0)

  function exportCsv() {
    downloadCsv(
      `shoptrack-sales-${period}.csv`,
      ['Date', 'Product', 'Quantity', 'Selling price', 'Unit cost', 'Profit'],
      filtered.map((s) => [s.date, s.productName, s.qty, s.sellPrice, s.unitCost, s.qty * (s.sellPrice - s.unitCost)])
    )
  }

  return (
    <div className="space-y-3">
      <Chips label="Sales period" options={options} value={period} onChange={setPeriod} />

      <div className="bg-surface border border-line rounded-md p-3 grid grid-cols-3 gap-2 text-sm">
        <div>
          <p className="text-xs text-muted">Sales</p>
          <p className="font-medium">{filtered.length}</p>
        </div>
        <div>
          <p className="text-xs text-muted">Revenue</p>
          <p className="font-medium">{money(revenue)}</p>
        </div>
        <div>
          <p className="text-xs text-muted">Profit</p>
          <p className={`font-medium ${profit < 0 ? 'text-bad' : 'text-good'}`}>{money(profit)}</p>
        </div>
      </div>

      <ul className="bg-surface border border-line rounded-md px-3">
        {filtered.slice(0, LIMIT).map((s) => (
          <li key={s.id} className="py-3 border-b border-line last:border-0 text-sm">
            <div className="flex justify-between gap-3">
              <span className="font-medium">{s.productName}</span>
              <span>{money(s.qty * s.sellPrice, 2)}</span>
            </div>
            <p className="text-xs text-muted mt-1">
              {s.qty} x {money(s.sellPrice, 2)}, profit {money(s.qty * (s.sellPrice - s.unitCost), 2)}, {formatDay(s.date)}
            </p>
          </li>
        ))}
      </ul>

      {filtered.length > LIMIT && (
        <p className="text-xs text-muted">
          Showing the latest {LIMIT} of {filtered.length}. The CSV has all of them.
        </p>
      )}

      <Button variant="secondary" onClick={exportCsv}>
        Export CSV
      </Button>
    </div>
  )
}
