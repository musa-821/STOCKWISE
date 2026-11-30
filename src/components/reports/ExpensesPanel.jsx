import { useState } from 'react'
import Button from '../ui/Button'
import EmptyState from '../ui/EmptyState'
import Field, { inputClass } from '../ui/Field'
import { formatDay, todayKey } from '../../utils/dateHelpers'
import { money } from '../../utils/format'

export default function ExpensesPanel({ expenses, onAdd }) {
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(todayKey)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
  const total = expenses.reduce((t, e) => t + e.amount, 0)

  async function handleSubmit(event) {
    event.preventDefault()
    const value = Number(amount)

    if (!description.trim()) return setError('Describe the expense.')
    if (!(value > 0)) return setError('Amount must be above 0.')
    if (!date) return setError('Choose the date.')

    setSaving(true)
    setError('')
    try {
      await onAdd({ description: description.trim(), amount: value, date })
      setDescription('')
      setAmount('')
    } catch {
      setError('Could not save. Check that the data server is running.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="bg-surface border border-line rounded-md p-4 space-y-3">
        <h3 className="text-sm font-medium">Add an expense</h3>
        <div className="grid sm:grid-cols-3 gap-3">
          <Field label="Description">
            <input className={inputClass} value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <Field label="Amount (KSh)">
            <input className={inputClass} type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </Field>
          <Field label="Date">
            <input className={inputClass} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
        </div>
        {error && (
          <p role="alert" className="text-sm text-bad">
            {error}
          </p>
        )}
        <Button type="submit" disabled={saving}>
          Save expense
        </Button>
      </form>

      {sorted.length === 0 ? (
        <EmptyState title="No expenses in this period" />
      ) : (
        <>
          <ul className="bg-surface border border-line rounded-md px-3">
            {sorted.map((e) => (
              <li key={e.id} className="flex justify-between gap-3 py-3 text-sm border-b border-line last:border-0">
                <span>
                  {e.description}
                  <span className="block text-xs text-muted">{formatDay(e.date)}</span>
                </span>
                <span>{money(e.amount)}</span>
              </li>
            ))}
          </ul>
          <p className="text-sm">
            Total in this period: <span className="font-medium">{money(total)}</span>
          </p>
        </>
      )}
    </div>
  )
}
