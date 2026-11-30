import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Menu, Store, X } from 'lucide-react'

const links = [
  ['/', 'Dashboard'],
  ['/products', 'Products'],
  ['/purchases', 'Purchases'],
  ['/sales', 'Sales'],
  ['/inventory', 'Inventory'],
  ['/reports', 'Reports'],
]

const linkClass = ({ isActive }) =>
  `px-3 py-2 rounded-md text-sm ${
    isActive ? 'bg-brand-soft text-brand font-medium' : 'text-muted hover:text-ink'
  }`

export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="bg-surface border-b border-line">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-md bg-brand text-white flex items-center justify-center">
            <Store size={16} aria-hidden="true" />
          </span>
          <span className="font-medium">ShopTrack</span>
        </div>

        <nav className="hidden md:flex gap-1" aria-label="Main">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={linkClass}>
              {label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="md:hidden p-2 -mr-2"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <nav className="md:hidden flex flex-col px-4 pb-3" aria-label="Main">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={linkClass}
              onClick={() => setOpen(false)}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
