import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'

// Pages read the shop data with useOutletContext, so nothing is passed down by hand.
export default function Layout({ shop }) {
  return (
    <>
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-6">
        <Outlet context={shop} />
      </main>
    </>
  )
}
