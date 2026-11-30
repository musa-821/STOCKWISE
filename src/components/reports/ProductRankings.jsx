import { useState } from 'react'
import Chips from '../ui/Chips'
import EmptyState from '../ui/EmptyState'
import { money } from '../../utils/format'

const metrics = [
  { value: 'units', label: 'Units' },
  { value: 'revenue', label: 'Revenue' },
  { value: 'profit', label: 'Profit' },
]

export default function ProductRankings({ products, notSold }) {
  const [metric, setMetric] = useState('units')

  const ranked = [...products].sort((a, b) => b[metric] - a[metric])
  const top = Math.max(1, ...ranked.map((p) => p[metric]))
  const show = (p) => (metric === 'units' ? `${p.units} units` : money(p[metric]))

  return (
    <div className="space-y-4">
      <Chips label="Rank by" options={metrics} value={metric} onChange={setMetric} />

      {ranked.length === 0 ? (
        <EmptyState title="No sales in this period" />
      ) : (
        <ul className="space-y-2">
          {ranked.map((p, i) => (
            <li key={p.id} className="bg-surface border border-line rounded-md p-3">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span>
                  {i + 1}. {p.name}
                  {i === 0 && <span className="ml-2 text-xs text-good">Highest</span>}
                  {i === ranked.length - 1 && ranked.length > 1 && <span className="ml-2 text-xs text-bad">Lowest</span>}
                </span>
                <span className="font-medium">{show(p)}</span>
              </div>
              <div className="h-1.5 rounded-full bg-brand-soft mt-2">
                <div
                  className="h-full rounded-full bg-brand"
                  style={{ width: `${Math.max(3, (p[metric] / top) * 100)}%` }}
                />
              </div>
              <p className="text-xs text-muted mt-2">
                {p.units} units, {money(p.revenue)} revenue, {money(p.profit)} profit
              </p>
            </li>
          ))}
        </ul>
      )}

      <section>
        <h3 className="text-sm font-medium mb-2">Not sold in this period</h3>
        {notSold.length === 0 ? (
          <p className="text-sm text-muted">Every product sold at least once.</p>
        ) : (
          <>
            <ul className="bg-surface border border-line rounded-md px-3">
              {notSold.map((name) => (
                <li key={name} className="py-2 text-sm border-b border-line last:border-0">
                  {name}
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted mt-2">Money is tied up in these. Consider a promotion, or stop restocking them.</p>
          </>
        )}
      </section>
    </div>
  )
}
