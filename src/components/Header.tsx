import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LogOut, Menu, ShoppingCart, X } from 'lucide-react'

import { useAuthStore } from '@/stores/authStore'
import { useCartStore } from '@/stores/cartStore'

function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const { user, logout } = useAuthStore()
  const { totalQty } = useCartStore()

  return (
    <header className="border-b bg-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-2xl font-bold text-primary">
            Swift<span className="text-accent">Cart</span>
          </Link>

          <nav className="hidden md:flex gap-8">
            <Link to="/" className="text-sm font-medium hover:text-primary">
              Home
            </Link>
            <Link to="/products" className="text-sm font-medium hover:text-primary">
              Products
            </Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="text-sm font-medium hover:text-primary">
                Admin
              </Link>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-6">
            {user ? (
              <>
                <span className="text-sm">{user.firstName}</span>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 text-sm font-medium hover:text-primary"
                >
                  <LogOut size={18} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium hover:text-primary">
                  Login
                </Link>
                <Link to="/register" className="text-sm font-medium hover:text-primary">
                  Register
                </Link>
              </>
            )}

            <Link to="/cart" className="relative">
              <ShoppingCart size={20} />
              {totalQty > 0 && (
                <span className="absolute -top-2 -right-2 bg-accent text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                  {totalQty}
                </span>
              )}
            </Link>
          </div>

          <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {isOpen && (
          <nav className="md:hidden pb-4 border-t">
            <Link to="/" className="block py-2 text-sm hover:text-primary">
              Home
            </Link>
            <Link to="/products" className="block py-2 text-sm hover:text-primary">
              Products
            </Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="block py-2 text-sm hover:text-primary">
                Admin
              </Link>
            )}
            <Link to="/cart" className="block py-2 text-sm hover:text-primary">
              Cart ({totalQty})
            </Link>
            {user ? (
              <button
                onClick={() => {
                  logout()
                  setIsOpen(false)
                }}
                className="w-full text-left py-2 text-sm hover:text-primary"
              >
                Logout
              </button>
            ) : (
              <>
                <Link to="/login" className="block py-2 text-sm hover:text-primary">
                  Login
                </Link>
                <Link to="/register" className="block py-2 text-sm hover:text-primary">
                  Register
                </Link>
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  )
}

export default Header
