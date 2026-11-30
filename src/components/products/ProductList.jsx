import Button from '../ui/Button'
import EmptyState from '../ui/EmptyState'
import { StatusBadge } from '../ui/Badge'
import { money, percent } from '../../utils/format'

export default function ProductList({ rows, onEdit, onArchive }) {
  if (rows.length === 0) {
    return <EmptyState title="No products found" text="Add a product, or change your search." />
  }

  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.id} className="bg-surface border border-line rounded-md p-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium">{r.name}</p>
              <p className="text-xs text-muted">{r.category}</p>
            </div>
            <StatusBadge status={r.status} />
          </div>

          <p className="text-sm mt-2">
            Cost {money(r.avgCost)}, sells at {money(r.sellPrice)}
            <span className="text-muted"> ({percent(r.sellPrice - r.avgCost, r.sellPrice)}% margin)</span>
          </p>
          <p className="text-xs text-muted mt-1">
            {r.stock} in stock, reorder at {r.reorderLevel}
          </p>

          <div className="flex gap-2 mt-3">
            <Button variant="secondary" className="h-8 px-3 text-xs" onClick={() => onEdit(r)}>
              Edit
            </Button>
            <Button variant="danger" className="h-8 px-3 text-xs" onClick={() => onArchive(r)}>
              Archive
            </Button>
          </div>
        </li>
      ))}
    </ul>
  )
}
