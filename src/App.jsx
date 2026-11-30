import { Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Button from './components/ui/Button'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Purchases from './pages/Purchases'
import Sales from './pages/Sales'
import Inventory from './pages/Inventory'
import Reports from './pages/Reports'
import useShopData from './hooks/useShopData'

function NotFound() {
  return <p className="text-sm text-muted">This page does not exist.</p>
}

export default function App() {
  const shop = useShopData()

  if (shop.loading) {
    return <p className="p-6 text-sm text-muted">Loading...</p>
  }

  if (shop.error) {
    return (
      <div className="max-w-md mx-auto p-6">
        <div className="bg-surface border border-line rounded-md p-4">
          <p className="text-sm text-bad">{shop.error}</p>
          <Button className="mt-4" onClick={shop.reload}>
            Try again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <Routes>
      <Route element={<Layout shop={shop} />}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="purchases" element={<Purchases />} />
        <Route path="sales" element={<Sales />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="reports" element={<Reports />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
