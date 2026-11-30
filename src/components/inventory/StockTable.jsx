import { useState } from 'react'
import Chips from '../ui/Chips'
import EmptyState from '../ui/EmptyState'
import { inputClass } from '../ui/Field'
import { StatusBadge } from '../ui/Badge'
import { money } from '../../utils/format'

const filters = [
  { value: 'all', label: 'All' },
  { value: 'low', label: 'Low' },
  { value: 'out', label: 'Out' },
  { value: 'ok', label: 'In stock' },
]
const severity = { out: 0, low: 1, ok: 2 }

function Line({ label, value }) {
  return (
    <div className="flex justify-between py-1.5 border-b border-line last:border-0 text-sm">
      <span className="text-muted">{label}</span>
      <span>{value}</span>
    </div>
  )
}

export default function StockTable({ rows }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [openId, setOpenId] = useState(null)

  const shown = rows
    .filter((r) => r.name.toLowerCase().includes(query.trim().toLowerCase()))
    .filter((r) => filter === 'all' || r.status === filter)
    .sort((a, b) => severity[a.status] - severity[b.status] || a.name.localeCompare(b.name))

  return (
    <div className="space-y-3">
      <input
        className={inputClass}
        type="search"
        placeholder="Search products"
        aria-label="Search products"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <Chips label="Stock status" options={filters} value={filter} onChange={setFilter} />

      {shown.length === 0 ? (
        <EmptyState title="No products match" />
      ) : (
        <ul className="space-y-2">
          {shown.map((r) => {
            const open = openId === r.id
            return (
              <li key={r.id} className="bg-surface border border-line rounded-md">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenId(open ? null : r.id)}
                  className="w-full flex items-center justify-between gap-3 text-left p-3"
                >
                  <span>
                    <span className="block text-sm font-medium">{r.name}</span>
                    <span className="block text-xs text-muted">
                      Opening {r.openingStock}, bought {r.purchasedQty}, sold {r.soldQty}
                      {r.adjustedQty !== 0 ? `, adjusted ${r.adjustedQty}` : ''}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block text-base font-medium">{r.stock}</span>
                    <StatusBadge status={r.status} />
                  </span>
                </button>

                {open && (
                  <div className="px-3 pb-3">
                    <Line label="Reorder level" value={r.reorderLevel} />
                    <Line label="Total movement" value={`${r.purchasedQty + r.soldQty + Math.abs(r.adjustedQty)} units`} />
                    <Line label="Purchase value" value={money(r.purchasedValue)} />
                    <Line label={`Remaining value (${r.stock} x ${money(r.avgCost, 2)})`} value={money(r.stockValue)} />
                    <Line label={`Selling value (${r.stock} x ${money(r.sellPrice)})`} value={money(r.sellingValue)} />
                    {r.soldQty === 0 && (
                      <p className="text-xs text-warn mt-2">No sales yet. Money is tied up in this product.</p>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
