import { useState } from 'react'
import Badge from '../ui/Badge'
import Chips from '../ui/Chips'
import EmptyState from '../ui/EmptyState'
import { formatDay } from '../../utils/dateHelpers'

const LIMIT = 100
const filters = [
  { value: 'all', label: 'All' },
  { value: 'in', label: 'Stock in' },
  { value: 'sale', label: 'Sales' },
  { value: 'adjustment', label: 'Adjustments' },
]
const typeLabel = { in: 'Stock in', sale: 'Sale', adjustment: 'Adjustment' }
const typeTone = { in: 'ok', sale: 'neutral', adjustment: 'low' }

export default function MovementHistory({ purchases, sales, adjustments, rows }) {
  const [filter, setFilter] = useState('all')
  const names = new Map(rows.map((r) => [r.id, r.name]))

  // There is no stored movements table. The history is the three record lists merged.
  const movements = [
    ...purchases.map((p) => ({ key: `p${p.id}`, id: p.id, date: p.date, productId: p.productId, type: 'in', qty: p.qty, note: p.supplier || 'Purchase' })),
    ...sales.map((s) => ({ key: `s${s.id}`, id: s.id, date: s.date, productId: s.productId, type: 'sale', qty: -s.qty, note: 'Sale' })),
    ...adjustments.map((a) => ({ key: `a${a.id}`, id: a.id, date: a.date, productId: a.productId, type: 'adjustment', qty: a.qty, note: a.reason })),
  ]
    .filter((m) => filter === 'all' || m.type === filter)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)

  return (
    <div className="space-y-3">
      <Chips label="Movement type" options={filters} value={filter} onChange={setFilter} />

      {movements.length === 0 ? (
        <EmptyState title="No movements yet" />
      ) : (
        <ul className="bg-surface border border-line rounded-md px-3">
          {movements.slice(0, LIMIT).map((m) => (
            <li key={m.key} className="py-3 border-b border-line last:border-0 text-sm">
              <div className="flex justify-between gap-3">
                <span className="font-medium">{names.get(m.productId) || 'Removed product'}</span>
                <span className={m.qty > 0 ? 'text-good' : ''}>
                  {m.qty > 0 ? '+' : '-'}
                  {Math.abs(m.qty)}
                </span>
              </div>
              <p className="text-xs text-muted mt-1 flex items-center gap-2">
                <Badge tone={typeTone[m.type]}>{typeLabel[m.type]}</Badge>
                {m.note}, {formatDay(m.date)}
              </p>
            </li>
          ))}
        </ul>
      )}

      {movements.length > LIMIT && <p className="text-xs text-muted">Showing the latest {LIMIT} of {movements.length}.</p>}
    </div>
  )
}
