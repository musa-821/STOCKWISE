import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import Button from '../components/ui/Button'
import Chips from '../components/ui/Chips'
import ProfitLoss from '../components/reports/ProfitLoss'
import ProductRankings from '../components/reports/ProductRankings'
import DayTrends from '../components/reports/DayTrends'
import ExpensesPanel from '../components/reports/ExpensesPanel'
import { api } from '../utils/api'
import { calcReport } from '../utils/calcReport'
import { formatDay } from '../utils/dateHelpers'
import { downloadCsv } from '../utils/exportCsv'

const ranges = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: 'all', label: 'All records' },
]
const tabs = [
  { value: 'pl', label: 'Profit and loss' },
  { value: 'products', label: 'Products' },
  { value: 'days', label: 'Days' },
  { value: 'expenses', label: 'Expenses' },
]

export default function Reports() {
  const { rows, totals, sales, purchases, expenses, reload } = useOutletContext()
  const [range, setRange] = useState('30')
  const [tab, setTab] = useState('pl')

  const report = useMemo(
    () => calcReport({ sales, purchases, expenses, rows }, range),
    [sales, purchases, expenses, rows, range]
  )

  async function addExpense(expense) {
    await api.expenses.add(expense)
    await reload()
  }

  function exportCsv() {
    const name = `shoptrack-${tab}-${range}.csv`
    if (tab === 'pl') {
      downloadCsv(name, ['Item', 'Amount'], [
        ['Sales revenue', report.revenue],
        ['Cost of goods sold', report.cogs],
        ['Gross profit', report.grossProfit],
        ['Expenses', report.expenseTotal],
        ['Net profit', report.netProfit],
        ['Purchases', report.purchaseTotal],
      ])
    } else if (tab === 'products') {
      downloadCsv(name, ['Product', 'Units', 'Revenue', 'Profit'], report.products.map((p) => [p.name, p.units, p.revenue, p.profit]))
    } else if (tab === 'days') {
      downloadCsv(name, ['Date', 'Revenue', 'Cost', 'Profit'], report.days.map((d) => [d.key, d.revenue, d.cogs, d.profit]))
    } else {
      downloadCsv(name, ['Date', 'Description', 'Amount'], report.expenses.map((e) => [e.date, e.description, e.amount]))
    }
  }

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-xl font-medium">Reports</h1>
        <p className="text-sm text-muted mt-1">
          {formatDay(report.from)} to {formatDay(report.to)}
        </p>
      </header>

      <Chips label="Report period" options={ranges} value={range} onChange={setRange} />
      <Chips label="Report type" options={tabs} value={tab} onChange={setTab} />

      {tab === 'pl' && <ProfitLoss report={report} stockValue={totals.stockValue} />}
      {tab === 'products' && <ProductRankings products={report.products} notSold={report.notSold} />}
      {tab === 'days' && <DayTrends report={report} />}
      {tab === 'expenses' && <ExpensesPanel expenses={report.expenses} onAdd={addExpense} />}

      <Button variant="secondary" onClick={exportCsv}>
        Export CSV
      </Button>
    </div>
  )
}
