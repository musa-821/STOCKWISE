const BASE = 'http://localhost:3001'

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) throw new Error(`${path} failed with status ${res.status}`)
  return res.status === 204 ? null : res.json()
}

const list = (path) => () => request(path)
const add = (path) => (item) => request(path, { method: 'POST', body: JSON.stringify(item) })

export const api = {
  products: {
    list: list('/products'),
    add: add('/products'),
    update: (id, changes) =>
      request(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(changes) }),
  },
  purchases: { list: list('/purchases'), add: add('/purchases') },
  sales: { list: list('/sales'), add: add('/sales') },
  adjustments: { list: list('/adjustments'), add: add('/adjustments') },
  expenses: { list: list('/expenses'), add: add('/expenses') },
}
