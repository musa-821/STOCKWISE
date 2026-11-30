// Same-day order matters: stock arrives first, then sells, then corrections.
const EVENT_ORDER = { purchase: 0, sale: 1, adjustment: 2 }

const byDateThenType = (a, b) =>
  a.date.localeCompare(b.date) ||
  EVENT_ORDER[a.type] - EVENT_ORDER[b.type] ||
  a.id - b.id

export function stockStatus(stock, reorderLevel) {
  if (stock <= 0) return 'out'
  if (stock <= reorderLevel) return 'low'
  return 'ok'
}

export function weightedAvgCost(oldQty, oldCost, newQty, newCost) {
  const total = oldQty + newQty
  if (total === 0) return newCost
  return (oldQty * oldCost + newQty * newCost) / total
}

export function calcInventory(products, purchases, sales, adjustments = []) {
  return products.map((product) => {
    const events = [
      ...purchases
        .filter((p) => p.productId === product.id)
        .map((p) => ({ type: 'purchase', id: p.id, date: p.date, qty: p.qty, unitCost: p.unitCost })),
      ...sales
        .filter((s) => s.productId === product.id)
        .map((s) => ({ type: 'sale', id: s.id, date: s.date, qty: s.qty, sellPrice: s.sellPrice, unitCost: s.unitCost })),
      ...adjustments
        .filter((a) => a.productId === product.id)
        .map((a) => ({ type: 'adjustment', id: a.id, date: a.date, qty: a.qty })),
    ].sort(byDateThenType)

    let stock = product.openingStock
    let avgCost = product.openingCost
    let purchasedQty = 0
    let purchasedValue = 0
    let soldQty = 0
    let adjustedQty = 0
    let revenue = 0
    let cogs = 0

    for (const e of events) {
      if (e.type === 'purchase') {
        avgCost = weightedAvgCost(stock, avgCost, e.qty, e.unitCost)
        stock += e.qty
        purchasedQty += e.qty
        purchasedValue += e.qty * e.unitCost
      } else if (e.type === 'sale') {
        stock -= e.qty
        soldQty += e.qty
        revenue += e.qty * e.sellPrice
        cogs += e.qty * e.unitCost
      } else {
        stock += e.qty
        adjustedQty += e.qty
      }
    }

    return {
      ...product,
      purchasedQty,
      purchasedValue,
      soldQty,
      adjustedQty,
      stock,
      avgCost,
      revenue,
      cogs,
      profit: revenue - cogs,
      stockValue: stock * avgCost,
      sellingValue: stock * product.sellPrice,
      status: stockStatus(stock, product.reorderLevel),
    }
  })
}

export function summarize(rows, expenses = []) {
  const sum = (list, key) => list.reduce((total, r) => total + r[key], 0)
  // Archived products keep their sales history but no longer count as stock on the shelf.
  const active = rows.filter((r) => !r.archived)
  const totalExpenses = expenses.reduce((total, e) => total + e.amount, 0)
  const grossProfit = sum(rows, 'revenue') - sum(rows, 'cogs')

  return {
    revenue: sum(rows, 'revenue'),
    cogs: sum(rows, 'cogs'),
    grossProfit,
    expenses: totalExpenses,
    netProfit: grossProfit - totalExpenses,
    purchases: sum(rows, 'purchasedValue'),
    stockValue: sum(active, 'stockValue'),
    sellingValue: sum(active, 'sellingValue'),
    totalProducts: active.length,
    lowCount: active.filter((r) => r.status === 'low').length,
    outCount: active.filter((r) => r.status === 'out').length,
  }
}
