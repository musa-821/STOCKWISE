import { money } from '../../utils/format'

export default function TopProducts({ rows }) {
  const top = rows
    .filter((r) => r.soldQty > 0)
    .sort((a, b) => b.soldQty - a.soldQty)
    .slice(0, 5)

  return (
    <section className="bg-surface border border-line rounded-md p-4">
      <h2 className="text-sm font-medium mb-2">Top-selling products</h2>

      {top.length === 0 ? (
        <p className="text-sm text-muted">No sales recorded yet.</p>
      ) : (
        <ul>
          {top.map((r) => (
            <li
              key={r.id}
              className="flex justify-between gap-3 py-2 text-sm border-b border-line last:border-0"
            >
              <span>{r.name}</span>
              <span className="text-muted text-right">
                {r.soldQty} units, {money(r.revenue)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
