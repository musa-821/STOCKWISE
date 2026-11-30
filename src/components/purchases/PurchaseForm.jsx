import { useState } from 'react'
import Button from '../ui/Button'
import Field, { inputClass } from '../ui/Field'
import { weightedAvgCost } from '../../utils/calcInventory'
import { todayKey } from '../../utils/dateHelpers'
import { money } from '../../utils/format'

export default function PurchaseForm({ rows, onSubmit }) {
  const [productId, setProductId] = useState('')
  const [qty, setQty] = useState('')
  const [unitCost, setUnitCost] = useState('')
  const [supplier, setSupplier] = useState('')
  const [date, setDate] = useState(todayKey)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  const selected = rows.find((r) => r.id === Number(productId))
  const q = Number(qty)
  const cost = Number(unitCost)
  const valid = Boolean(selected) && Number.isInteger(q) && q > 0 && cost > 0

  const newStock = valid ? selected.stock + q : 0
  const newAvg = valid ? weightedAvgCost(selected.stock, selected.avgCost, q, cost) : 0

  async function handleSubmit(event) {
    event.preventDefault()
    setNotice('')

    if (!selected) return setError('Choose a product.')
    if (!Number.isInteger(q) || q < 1) return setError('Quantity must be a whole number of 1 or more.')
    if (!(cost > 0)) return setError('Unit cost must be above 0.')
    if (!date) return setError('Choose the date of the purchase.')

    setSaving(true)
    setError('')
    try {
      await onSubmit({ productId: selected.id, qty: q, unitCost: cost, supplier: supplier.trim(), date })
      setNotice(`Saved. ${selected.name} now has ${newStock} in stock.`)
      setQty('')
      setUnitCost('')
      setSupplier('')
    } catch {
      setError('Could not save. Check that the data server is running.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-surface border border-line rounded-md p-4 space-y-3">
      <h2 className="text-sm font-medium">Record a purchase</h2>

      <Field label="Product">
        <select className={inputClass} value={productId} onChange={(e) => setProductId(e.target.value)}>
          <option value="">Choose a product</option>
          {rows.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} ({r.stock} in stock)
            </option>
          ))}
        </select>
      </Field>

      <div className="grid sm:grid-cols-2 gap-3">
        <Field label="Quantity received">
          <input className={inputClass} type="number" min="1" step="1" value={qty} onChange={(e) => setQty(e.target.value)} />
        </Field>

        <Field
          label="Unit cost (KSh)"
          hint={selected ? `Current average cost ${money(selected.avgCost, 2)}` : undefined}
        >
          <input className={inputClass} type="number" min="0" step="0.01" value={unitCost} onChange={(e) => setUnitCost(e.target.value)} />
        </Field>

        <Field label="Supplier (optional)">
          <input className={inputClass} value={supplier} onChange={(e) => setSupplier(e.target.value)} />
        </Field>

        <Field label="Date">
          <input className={inputClass} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
      </div>

      {valid && (
        <div className="bg-page rounded-md p-3 text-sm space-y-1">
          <p>Total cost {money(q * cost, 2)}</p>
          <p>
            Stock {selected.stock} to {newStock}
          </p>
          <p>
            Average cost {money(selected.avgCost, 2)} to {money(newAvg, 2)}
          </p>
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

      <Button type="submit" disabled={saving}>
        Record purchase
      </Button>
    </form>
  )
}
