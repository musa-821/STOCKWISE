import { useOutletContext } from 'react-router-dom'
import PurchaseForm from '../components/purchases/PurchaseForm'
import PurchaseHistory from '../components/purchases/PurchaseHistory'
import { api } from '../utils/api'

export default function Purchases() {
  const { rows, activeRows, purchases, reload } = useOutletContext()

  async function addPurchase(purchase) {
    await api.purchases.add(purchase)
    await reload()
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-medium">Purchases</h1>
        <p className="text-sm text-muted mt-1">Stock coming in from suppliers.</p>
      </div>

      <PurchaseForm rows={activeRows} onSubmit={addPurchase} />

      <section>
        <h2 className="text-sm font-medium mb-2">Purchase history</h2>
        <PurchaseHistory purchases={purchases} rows={rows} />
      </section>
    </div>
  )
}
