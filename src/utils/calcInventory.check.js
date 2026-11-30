import assert from 'node:assert/strict'
import { calcInventory, summarize, weightedAvgCost } from './calcInventory.js'

// Worked example: 20 bought at 200, 12 sold at 280.
const oil = [{ id: 1, name: 'Cooking oil 1L', sellPrice: 280, reorderLevel: 5, openingStock: 0, openingCost: 0 }]
const purchases = [{ id: 1, productId: 1, qty: 20, unitCost: 200, date: '2026-11-01' }]
const sales = [{ id: 1, productId: 1, qty: 12, sellPrice: 280, unitCost: 200, date: '2026-11-02' }]

const [row] = calcInventory(oil, purchases, sales)
assert.equal(row.purchasedValue, 4000)
assert.equal(row.revenue, 3360)
assert.equal(row.cogs, 2400)
assert.equal(row.profit, 960)
assert.equal(row.stock, 8)
assert.equal(row.stockValue, 1600)
assert.equal(row.status, 'ok')

const totals = summarize([row], [{ id: 1, amount: 300 }])
assert.equal(totals.grossProfit, 960)
assert.equal(totals.netProfit, 660)

// 3 in stock at 200, then 20 bought at 220.
assert.equal(weightedAvgCost(3, 200, 20, 220).toFixed(2), '217.39')

// A product with nothing in stock takes the new purchase cost.
assert.equal(weightedAvgCost(0, 0, 10, 55), 55)

// Stock reaches the reorder level exactly: low, not ok.
const [low] = calcInventory(oil, purchases, [{ ...sales[0], qty: 15 }])
assert.equal(low.stock, 5)
assert.equal(low.status, 'low')

console.log('All inventory checks passed')
