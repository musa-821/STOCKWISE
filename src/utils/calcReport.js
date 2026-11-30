import { WEEKDAYS, addDays, formatDay, parseKey, todayKey } from './dateHelpers'

const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0)

// The period ends on the latest recorded date, so the demo data stays visible as the calendar moves on.
export function rangeFor(range, { sales, purchases, expenses }) {
  const dates = [...sales, ...purchases, ...expenses].map((item) => item.date)
  const to = dates.reduce((max, d) => (d > max ? d : max), '') || todayKey()

  if (range === 'all') {
    const from = sales.reduce((min, s) => (s.date < min ? s.date : min), to)
    return { from, to }
  }
  return { from: addDays(to, -(Number(range) - 1)), to }
}

export function calcReport({ sales, purchases, expenses, rows }, range) {
  const { from, to } = rangeFor(range, { sales, purchases, expenses })
  const inRange = (item) => item.date >= from && item.date <= to

  const periodSales = sales.filter(inRange)
  const periodExpenses = expenses.filter(inRange)
  const purchaseTotal = sum(purchases.filter(inRange), (p) => p.qty * p.unitCost)

  const revenue = sum(periodSales, (s) => s.qty * s.sellPrice)
  const cogs = sum(periodSales, (s) => s.qty * s.unitCost)
  const expenseTotal = sum(periodExpenses, (e) => e.amount)

  const days = []
  const byKey = {}
  for (let key = from; key <= to; key = addDays(key, 1)) {
    const day = { key, label: formatDay(key), revenue: 0, cogs: 0, profit: 0 }
    days.push(day)
    byKey[key] = day
  }
  periodSales.forEach((s) => {
    byKey[s.date].revenue += s.qty * s.sellPrice
    byKey[s.date].cogs += s.qty * s.unitCost
  })
  days.forEach((d) => {
    d.profit = d.revenue - d.cogs
  })

  // Only full 7-day blocks, so a short week never looks like a sales drop.
  const blocks = Math.floor(days.length / 7)
  const weeks = []
  for (let b = 0; b < blocks; b++) {
    const slice = days.slice(days.length - 7 * (blocks - b), days.length - 7 * (blocks - b - 1))
    weeks.push({
      key: slice[0].key,
      label: `Wk ${b + 1}`,
      revenue: sum(slice, (d) => d.revenue),
      profit: sum(slice, (d) => d.profit),
    })
  }

  const perProduct = new Map()
  periodSales.forEach((s) => {
    const entry = perProduct.get(s.productId) || {
      id: s.productId,
      name: s.productName,
      units: 0,
      revenue: 0,
      profit: 0,
    }
    entry.units += s.qty
    entry.revenue += s.qty * s.sellPrice
    entry.profit += s.qty * (s.sellPrice - s.unitCost)
    perProduct.set(s.productId, entry)
  })
  const notSold = rows.filter((r) => !r.archived && !perProduct.has(r.id)).map((r) => r.name)

  const bestDay = days.reduce((best, d) => (d.revenue > best.revenue ? d : best), days[0])
  const worstDay = days.reduce((worst, d) => (d.revenue < worst.revenue ? d : worst), days[0])

  const weekdays = WEEKDAYS.map((name) => ({ name, total: 0, count: 0 }))
  days.forEach((d) => {
    const slot = weekdays[parseKey(d.key).getDay()]
    slot.total += d.revenue
    slot.count += 1
  })
  const averages = weekdays
    .filter((w) => w.count > 0)
    .map((w) => ({ name: w.name, average: w.total / w.count }))
  const bestWeekday = averages.reduce((a, b) => (b.average > a.average ? b : a), averages[0])
  const worstWeekday = averages.reduce((a, b) => (b.average < a.average ? b : a), averages[0])

  return {
    from,
    to,
    revenue,
    cogs,
    grossProfit: revenue - cogs,
    expenseTotal,
    netProfit: revenue - cogs - expenseTotal,
    purchaseTotal,
    expenses: periodExpenses,
    days,
    weeks,
    products: [...perProduct.values()],
    notSold,
    bestDay,
    worstDay,
    bestWeekday,
    worstWeekday,
  }
}
