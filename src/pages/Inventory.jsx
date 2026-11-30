import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import Chips from '../components/ui/Chips'
import StatCard from '../components/ui/StatCard'
import AdjustForm from '../components/inventory/AdjustForm'
import StockTable from '../components/inventory/StockTable'
import MovementHistory from '../components/inventory/MovementHistory'
import { api } from '../utils/api'
import { todayKey } from '../utils/dateHelpers'
import { money } from '../utils/format'

const tabs = [
  { value: 'stock', label: 'Stock levels' },
  { value: 'moves', label: 'Movement history' },
]

export default function Inventory() {
  const { rows, activeRows, totals, purchases, sales, adjustments, reload } = useOutletContext()
  const [tab, setTab] = useState('stock')

  async function adjust(adjustment) {
    await api.adjustments.add({ ...adjustment, date: todayKey() })
    await reload()
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-medium">Inventory</h1>
        <p className="text-sm text-muted mt-1">Remaining = opening + purchased - sold, plus or minus adjustments.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Stock value" value={money(totals.stockValue)} note="At average cost" />
        <StatCard
          label="Selling value"
          value={money(totals.sellingValue)}
          note={`Potential profit ${money(totals.sellingValue - totals.stockValue)}`}
        />
        <StatCard label="Low stock" value={totals.lowCount} tone={totals.lowCount > 0 ? 'warn' : 'default'} />
        <StatCard label="Out of stock" value={totals.outCount} tone={totals.outCount > 0 ? 'bad' : 'default'} />
      </div>

      <AdjustForm rows={activeRows} onSubmit={adjust} />

      <Chips label="Inventory view" options={tabs} value={tab} onChange={setTab} />

      {tab === 'stock' ? (
        <StockTable rows={activeRows} />
      ) : (
        <MovementHistory purchases={purchases} sales={sales} adjustments={adjustments} rows={rows} />
      )}
    </div>
  )
}
