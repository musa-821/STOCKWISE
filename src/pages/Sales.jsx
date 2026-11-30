import { useOutletContext } from 'react-router-dom'
import SaleForm from '../components/sales/SaleForm'
import SalesHistory from '../components/sales/SalesHistory'
import { api } from '../utils/api'

export default function Sales() {
  const { activeRows, sales, reload } = useOutletContext()

  async function recordSale(sale) {
    await api.sales.add(sale)
    await reload()
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-medium">Sales</h1>
        <p className="text-sm text-muted mt-1">Pick a product, set the quantity, record it.</p>
      </div>

      <SaleForm rows={activeRows} onSubmit={recordSale} />

      <section>
        <h2 className="text-sm font-medium mb-2">Sales history</h2>
        <SalesHistory sales={sales} />
      </section>
    </div>
  )
}
