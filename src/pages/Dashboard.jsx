import { useMemo } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import StatCard from '../components/ui/StatCard'
import EmptyState from '../components/ui/EmptyState'
import SalesChart from '../components/dashboard/SalesChart'
import TopProducts from '../components/dashboard/TopProducts'
import StockAlerts from '../components/dashboard/StockAlerts'
import { calcReport } from '../utils/calcReport'
import { money, percent } from '../utils/format'

export default function Dashboard() {
  const { rows, activeRows, totals, sales, purchases, expenses } = useOutletContext()

  const report = useMemo(
    () => calcReport({ sales, purchases, expenses, rows }, '30'),
    [sales, purchases, expenses, rows]
  )

  if (rows.length === 0) {
    return (
      <EmptyState title="No products yet" text="Add your first product to start tracking stock.">
        <Link to="/products" className="text-sm text-brand">
          Go to Products
        </Link>
      </EmptyState>
    )
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-medium">Dashboard</h1>
        <p className="text-sm text-muted mt-1">Totals cover every recorded sale.</p>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Revenue" value={money(totals.revenue)} note={`Cost of goods ${money(totals.cogs)}`} />
        <StatCard
          label={totals.grossProfit < 0 ? 'Gross loss' : 'Gross profit'}
          value={money(Math.abs(totals.grossProfit))}
          note={`${percent(totals.grossProfit, totals.revenue)}% margin`}
          tone={totals.grossProfit < 0 ? 'bad' : 'good'}
        />
        <StatCard
          label={totals.netProfit < 0 ? 'Net loss' : 'Net profit'}
          value={money(Math.abs(totals.netProfit))}
          note={`After ${money(totals.expenses)} expenses`}
          tone={totals.netProfit < 0 ? 'bad' : 'default'}
        />
        <StatCard label="Stock value" value={money(totals.stockValue)} note="At average cost" />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Products" value={totals.totalProducts} />
        <StatCard label="Low stock" value={totals.lowCount} tone={totals.lowCount > 0 ? 'warn' : 'default'} />
        <StatCard label="Out of stock" value={totals.outCount} tone={totals.outCount > 0 ? 'bad' : 'default'} />
      </div>

      <SalesChart days={report.days} weeks={report.weeks} />

      <div className="grid md:grid-cols-2 gap-4">
        <TopProducts rows={activeRows} />
        <StockAlerts rows={activeRows} />
      </div>
    </div>
  )
}
