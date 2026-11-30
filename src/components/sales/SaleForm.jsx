import { useState } from 'react'
import Button from '../ui/Button'
import Field, { inputClass } from '../ui/Field'
import { StatusBadge } from '../ui/Badge'
import { todayKey } from '../../utils/dateHelpers'
import { money } from '../../utils/format'

export default function SaleForm({ rows, onSubmit }) {
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [qty, setQty] = useState('1')
  const [price, setPrice] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  // Read from rows each render so the stock figure is fresh after every saved sale.
  const selected = rows.find((r) => r.id === selectedId)
  const q = Number(qty)
  const p = Number(price)

  let problem = ''
  if (selected) {
    if (!Number.isInteger(q) || q < 1) problem = 'Quantity must be a whole number of 1 or more.'
    else if (q > selected.stock) problem = `Only ${selected.stock} in stock.`
    else if (!(p > 0)) problem = 'Enter a selling price above 0.'
  }

  function choose(row) {
    setSelectedId(row.id)
    setQty('1')
    setPrice(String(row.sellPrice))
    setError('')
    setNotice('')
  }

  function change() {
    setSelectedId(null)
    setQuery('')
    setError('')
  }

  const step = (amount) => setQty(String(Math.max(1, (Number(qty) || 0) + amount)))

  async function handleSubmit(event) {
    event.preventDefault()
    if (!selected || problem) return

    setSaving(true)
    setError('')
    try {
      await onSubmit({
        productId: selected.id,
        productName: selected.name,
        qty: q,
        sellPrice: p,
        // Saved with the sale so later purchases never change this sale's profit.
        unitCost: Math.round(selected.avgCost * 100) / 100,
        date: todayKey(),
      })
      setNotice(`Sale recorded: ${q} x ${selected.name}.`)
      setSelectedId(null)
      setQuery('')
    } catch {
      setError('Could not save. Check that the data server is running.')
    } finally {
      setSaving(false)
    }
  }

  const matches = rows.filter((r) => r.name.toLowerCase().includes(query.trim().toLowerCase()))
  const revenue = q * p
  const cogs = selected ? q * selected.avgCost : 0
  const profit = revenue - cogs
  const stockAfter = selected ? selected.stock - q : 0

  return (
    <form onSubmit={handleSubmit} className="bg-surface border border-line rounded-md p-4 space-y-3">
      <h2 className="text-sm font-medium">Record a sale</h2>

      {!selected && (
        <div>
          <input
            className={inputClass}
            type="search"
            placeholder="Search products"
            aria-label="Search products"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <ul className="mt-2 space-y-2">
            {matches.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  disabled={r.stock <= 0}
                  onClick={() => choose(r)}
                  className="w-full flex items-center justify-between gap-3 text-left px-3 py-2 rounded-md border border-line hover:bg-page disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="text-sm">
                    {r.name}
                    <span className="block text-xs text-muted">{money(r.sellPrice)}</span>
                  </span>
                  <span className="flex items-center gap-2 text-xs text-muted">
                    {r.stock} left <StatusBadge status={r.status} />
                  </span>
                </button>
              </li>
            ))}
            {matches.length === 0 && <li className="text-sm text-muted">No product found.</li>}
          </ul>
        </div>
      )}

      {selected && (
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium">{selected.name}</p>
              <p className="text-xs text-muted">
                {selected.stock} in stock, average cost {money(selected.avgCost, 2)}
              </p>
            </div>
            <Button variant="secondary" className="h-8 px-3 text-xs" onClick={change}>
              Change
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Quantity">
              <div className="flex gap-2">
                <Button variant="secondary" className="w-10 px-0" aria-label="Decrease quantity" onClick={() => step(-1)}>
                  -
                </Button>
                <input
                  className={`${inputClass} text-center`}
                  type="number"
                  min="1"
                  step="1"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                />
                <Button variant="secondary" className="w-10 px-0" aria-label="Increase quantity" onClick={() => step(1)}>
                  +
                </Button>
              </div>
            </Field>

            <Field label="Selling price (KSh)">
              <input className={inputClass} type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
            </Field>
          </div>

          {!problem && (
            <div className="bg-page rounded-md p-3 text-sm space-y-1">
              <p>Revenue {money(revenue, 2)}</p>
              <p>Cost {money(cogs, 2)}</p>
              <p className={profit < 0 ? 'text-bad' : 'text-good'}>
                {profit < 0 ? 'Loss' : 'Profit'} {money(Math.abs(profit), 2)}
              </p>
              <p className="text-muted">
                Stock after sale: {stockAfter}
                {stockAfter <= selected.reorderLevel && stockAfter > 0 ? ' (below reorder level)' : ''}
                {stockAfter === 0 ? ' (sold out)' : ''}
              </p>
            </div>
          )}

          {problem && (
            <p role="alert" className="text-sm text-bad">
              {problem}
            </p>
          )}

          <Button type="submit" disabled={saving || Boolean(problem)} className="w-full">
            Record sale
          </Button>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-bad">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-sm text-good">
          {notice}
        </p>
      )}
    </form>
  )
}
