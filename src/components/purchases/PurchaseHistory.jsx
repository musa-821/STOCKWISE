import EmptyState from '../ui/EmptyState'
import { formatDay } from '../../utils/dateHelpers'
import { money } from '../../utils/format'

const LIMIT = 50

export default function PurchaseHistory({ purchases, rows }) {
  if (purchases.length === 0) {
    return <EmptyState title="No purchases yet" text="Record the first stock you receive." />
  }

  const names = new Map(rows.map((r) => [r.id, r.name]))
  const recent = [...purchases]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
    .slice(0, LIMIT)

  return (
    <div>
      <ul className="bg-surface border border-line rounded-md px-3">
        {recent.map((p) => (
          <li key={p.id} className="py-3 border-b border-line last:border-0 text-sm">
            <div className="flex justify-between gap-3">
              <span className="font-medium">{names.get(p.productId) || 'Removed product'}</span>
              <span>{money(p.qty * p.unitCost, 2)}</span>
            </div>
            <p className="text-xs text-muted mt-1">
              {p.qty} x {money(p.unitCost, 2)}, {p.supplier || 'no supplier'}, {formatDay(p.date)}
            </p>
          </li>
        ))}
      </ul>
      {purchases.length > LIMIT && (
        <p className="text-xs text-muted mt-2">Showing the latest {LIMIT} of {purchases.length}.</p>
      )}
    </div>
  )
}
