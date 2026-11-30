import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import Button from '../components/ui/Button'
import { inputClass } from '../components/ui/Field'
import ProductList from '../components/products/ProductList'
import ProductForm from '../components/products/ProductForm'
import { api } from '../utils/api'

export default function Products() {
  const { products, activeRows, reload } = useOutletContext()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))].sort(), [products])

  const visible = activeRows.filter((r) => r.name.toLowerCase().includes(query.trim().toLowerCase()))

  function openForm(row) {
    setEditing(row || null)
    setFormOpen(true)
  }

  function closeForm() {
    setEditing(null)
    setFormOpen(false)
  }

  async function save(values) {
    if (editing) {
      const { name, category, sellPrice, reorderLevel } = values
      await api.products.update(editing.id, { name, category, sellPrice, reorderLevel })
    } else {
      await api.products.add({ ...values, archived: false })
    }
    closeForm()
    await reload()
  }

  async function archive(row) {
    if (!window.confirm(`Archive ${row.name}? Its sales history stays in your reports.`)) return
    try {
      await api.products.update(row.id, { archived: true })
      setMessage('')
      await reload()
    } catch {
      setMessage('Could not archive the product. Check that the data server is running.')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-medium">Products</h1>
          <p className="text-sm text-muted mt-1">{activeRows.length} products</p>
        </div>
        <Button onClick={() => openForm(null)}>Add product</Button>
      </div>

      {formOpen && (
        <ProductForm
          key={editing ? editing.id : 'new'}
          initial={editing}
          categories={categories}
          onSubmit={save}
          onCancel={closeForm}
        />
      )}

      {message && (
        <p role="alert" className="text-sm text-bad">
          {message}
        </p>
      )}

      <input
        className={inputClass}
        type="search"
        placeholder="Search products"
        aria-label="Search products"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <ProductList rows={visible} onEdit={openForm} onArchive={archive} />
    </div>
  )
}
