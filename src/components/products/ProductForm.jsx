import { useState } from 'react'
import Button from '../ui/Button'
import Field, { inputClass } from '../ui/Field'
import { money, percent } from '../../utils/format'

const blank = {
  name: '',
  category: '',
  sellPrice: '',
  reorderLevel: '5',
  openingStock: '0',
  openingCost: '',
}

const fromProduct = (p) => ({
  name: p.name,
  category: p.category,
  sellPrice: String(p.sellPrice),
  reorderLevel: String(p.reorderLevel),
  openingStock: String(p.openingStock),
  openingCost: String(p.openingCost),
})

// Mount with key={product id} so the form starts fresh for each product.
export default function ProductForm({ initial, categories, onSubmit, onCancel }) {
  const editing = Boolean(initial)
  const [form, setForm] = useState(initial ? fromProduct(initial) : blank)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const set = (name) => (event) => setForm({ ...form, [name]: event.target.value })
  const sell = Number(form.sellPrice)
  const cost = Number(form.openingCost)

  function validate() {
    if (!form.name.trim()) return 'Enter a product name.'
    if (!form.category.trim()) return 'Enter or choose a category.'
    if (!(sell > 0)) return 'Selling price must be above 0.'
    const reorder = Number(form.reorderLevel)
    if (!Number.isInteger(reorder) || reorder < 0) return 'Reorder level must be a whole number, 0 or more.'
    if (!editing) {
      const stock = Number(form.openingStock)
      if (!Number.isInteger(stock) || stock < 0) return 'Opening stock must be a whole number, 0 or more.'
      if (stock > 0 && !(cost > 0)) return 'Enter the buying cost of the opening stock.'
    }
    return ''
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const problem = validate()
    if (problem) {
      setError(problem)
      return
    }

    setSaving(true)
    setError('')
    try {
      await onSubmit({
        name: form.name.trim(),
        category: form.category.trim(),
        sellPrice: sell,
        reorderLevel: Number(form.reorderLevel),
        openingStock: Number(form.openingStock),
        openingCost: cost,
      })
    } catch {
      setError('Could not save. Check that the data server is running.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-surface border border-line rounded-md p-4 space-y-3">
      <h2 className="text-sm font-medium">{editing ? 'Edit product' : 'Add product'}</h2>

      <div className="grid sm:grid-cols-2 gap-3">
        <Field label="Product name">
          <input className={inputClass} value={form.name} onChange={set('name')} />
        </Field>

        <Field label="Category">
          <input className={inputClass} list="category-options" value={form.category} onChange={set('category')} />
          <datalist id="category-options">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </Field>

        <Field label="Selling price (KSh)">
          <input className={inputClass} type="number" min="0" step="0.01" value={form.sellPrice} onChange={set('sellPrice')} />
        </Field>

        <Field label="Reorder level">
          <input className={inputClass} type="number" min="0" step="1" value={form.reorderLevel} onChange={set('reorderLevel')} />
        </Field>

        <Field label="Opening stock">
          <input
            className={inputClass}
            type="number"
            min="0"
            step="1"
            value={form.openingStock}
            onChange={set('openingStock')}
            disabled={editing}
          />
        </Field>

        <Field
          label="Opening cost per unit (KSh)"
          hint={editing ? 'Locked. Change stock with a purchase or an adjustment.' : undefined}
        >
          <input
            className={inputClass}
            type="number"
            min="0"
            step="0.01"
            value={form.openingCost}
            onChange={set('openingCost')}
            disabled={editing}
          />
        </Field>
      </div>

      {!editing && sell > 0 && cost > 0 && (
        <p className={`text-sm ${sell > cost ? 'text-good' : 'text-bad'}`}>
          {sell > cost
            ? `Profit per unit ${money(sell - cost, 2)}, margin ${percent(sell - cost, sell)}%`
            : `Selling price is not above cost. You lose ${money(cost - sell, 2)} per unit.`}
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-bad">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          Save product
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
