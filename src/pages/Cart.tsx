import { Link } from 'react-router-dom'

import { formatCurrencyINR } from '@/lib/currency'
import { useCartStore } from '@/stores/cartStore'

function Cart() {
  const { items, totalPrice, totalQty, removeItem, updateQuantity, clearCart } = useCartStore()

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-3">Your cart is empty</h1>
          <p className="text-gray-600 mb-6">Add a few pieces from the catalog and they’ll show up here.</p>
          <Link to="/products" className="btn-primary inline-block">
            Browse products
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-6xl mx-auto px-4 grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="bg-white rounded-3xl border shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">Shopping Cart</h1>
            <button onClick={clearCart} className="text-sm font-semibold text-primary hover:underline">
              Clear cart
            </button>
          </div>

          <div className="space-y-5">
            {items.map((item) => (
              <div key={`${item.productId}-${item.variantId || 'default'}`} className="flex gap-4 border-b pb-5 last:border-b-0">
                <img
                  src={item.image || 'https://placehold.co/240x240'}
                  alt={item.name}
                  className="h-24 w-24 rounded-2xl object-cover bg-gray-100"
                />

                <div className="flex-1">
                  <p className="font-semibold text-lg">{item.name}</p>
                  <p className="text-gray-500 mb-3">{formatCurrencyINR(item.price)} each</p>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(event) =>
                        updateQuantity(item.productId, Math.max(1, Number(event.target.value)), item.variantId)
                      }
                      className="w-20 rounded-xl border px-3 py-2"
                    />
                    <button
                      onClick={() => removeItem(item.productId, item.variantId)}
                      className="text-sm text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div className="font-semibold">{formatCurrencyINR(item.price * item.quantity)}</div>
              </div>
            ))}
          </div>
        </div>

        <aside className="bg-white rounded-3xl border shadow-sm p-6 h-fit">
          <h2 className="text-xl font-semibold mb-6">Order Summary</h2>
          <div className="space-y-3 text-sm mb-6">
            <div className="flex justify-between">
              <span className="text-gray-500">Items</span>
              <span>{totalQty}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Subtotal</span>
              <span>{formatCurrencyINR(totalPrice)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Shipping</span>
              <span>Free</span>
            </div>
          </div>

          <div className="flex justify-between text-lg font-bold border-t pt-4 mb-6">
            <span>Total</span>
            <span>{formatCurrencyINR(totalPrice)}</span>
          </div>

          <button className="btn-primary w-full py-3">Checkout coming next</button>
        </aside>
      </div>
    </div>
  )
}

export default Cart
