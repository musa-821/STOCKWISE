import { useState } from 'react'
import Button from '../ui/Button'
import Field, { inputClass } from '../ui/Field'

const reasons = ['Damaged', 'Expired', 'Counting correction', 'Other']

export default function AdjustForm({ rows, onSubmit }) {
  const [productId, setProductId] = useState('')
  const [qty, setQty] = useState('')
  const [reason, setReason] = useState(reasons[0])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setNotice('')

    const product = rows.find((r) => r.id === Number(productId))
    const change = Number(qty)

    if (!product) return setError('Choose a product.')
    if (!Number.isInteger(change) || change === 0) return setError('Enter a whole number, such as -2 for two lost units.')
    if (product.stock + change < 0) return setError(`That would make stock negative. Only ${product.stock} in stock.`)

    setSaving(true)
    setError('')
    try {
      await onSubmit({ productId: product.id, qty: change, reason })
      setNotice(`Saved. ${product.name} now has ${product.stock + change} in stock.`)
      setQty('')
    } catch {
      setError('Could not save. Check that the data server is running.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-surface border border-line rounded-md p-4 space-y-3">
      <h2 className="text-sm font-medium">Adjust stock</h2>

      <div className="grid sm:grid-cols-3 gap-3">
        <Field label="Product">
          <select className={inputClass} value={productId} onChange={(e) => setProductId(e.target.value)}>
            <option value="">Choose a product</option>
            {rows.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.stock})
              </option>
            ))}
          </select>
        </Field>

        <Field label="Change in units" hint="Use a minus sign for losses.">
          <input className={inputClass} type="number" step="1" value={qty} onChange={(e) => setQty(e.target.value)} />
        </Field>

        <Field label="Reason">
          <select className={inputClass} value={reason} onChange={(e) => setReason(e.target.value)}>
            {reasons.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </Field>
      </div>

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
        Save adjustment
      </Button>
    </form>
  )
}
