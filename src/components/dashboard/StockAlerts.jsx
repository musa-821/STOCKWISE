import { Link } from 'react-router-dom'
import { StatusBadge } from '../ui/Badge'

const severity = { out: 0, low: 1 }

export default function StockAlerts({ rows }) {
  const alerts = rows
    .filter((r) => r.status !== 'ok')
    .sort((a, b) => severity[a.status] - severity[b.status] || a.name.localeCompare(b.name))

  return (
    <section className="bg-surface border border-line rounded-md p-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-sm font-medium">Stock alerts</h2>
        <Link to="/purchases" className="text-sm text-brand">
          Record purchase
        </Link>
      </div>

      {alerts.length === 0 ? (
        <p className="text-sm text-muted">Every product is above its reorder level.</p>
      ) : (
        <ul>
          {alerts.map((r) => (
            <li
              key={r.id}
              className="flex justify-between items-center gap-3 py-2 text-sm border-b border-line last:border-0"
            >
              <span>{r.name}</span>
              <span className="flex items-center gap-2 text-muted">
                {r.stock} left <StatusBadge status={r.status} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
