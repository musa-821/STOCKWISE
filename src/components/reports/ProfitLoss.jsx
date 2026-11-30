import { money, percent } from '../../utils/format'

function Line({ label, value, strong = false, tone = '' }) {
  return (
    <div className="flex justify-between gap-3 py-2.5 border-b border-line last:border-0 text-sm">
      <span className={strong ? 'font-medium' : ''}>{label}</span>
      <span className={`${strong ? 'font-medium' : ''} ${tone}`}>{value}</span>
    </div>
  )
}

export default function ProfitLoss({ report, stockValue }) {
  const { revenue, cogs, grossProfit, expenseTotal, netProfit, purchaseTotal } = report

  return (
    <section className="bg-surface border border-line rounded-md px-4 py-2">
      <Line label="Sales revenue" value={money(revenue)} />
      <Line label="Cost of goods sold" value={`- ${money(cogs)}`} />
      <Line
        strong
        label={grossProfit < 0 ? 'Gross loss' : 'Gross profit'}
        value={`${money(Math.abs(grossProfit))} (${percent(grossProfit, revenue)}%)`}
        tone={grossProfit < 0 ? 'text-bad' : 'text-good'}
      />
      <Line label="Expenses" value={`- ${money(expenseTotal)}`} />
      <Line
        strong
        label={netProfit < 0 ? 'Net loss' : 'Net profit'}
        value={`${money(Math.abs(netProfit))} (${percent(netProfit, revenue)}%)`}
        tone={netProfit < 0 ? 'text-bad' : 'text-good'}
      />
      <Line label="Purchases in this period" value={money(purchaseTotal)} />
      <Line label="Stock value today" value={money(stockValue)} />
    </section>
  )
}
