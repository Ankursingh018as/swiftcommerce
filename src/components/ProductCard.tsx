import { Link } from 'react-router-dom'
import { ShoppingCart as CartIcon } from 'lucide-react'

import { formatCurrencyINR } from '@/lib/currency'
import { useCartStore } from '@/stores/cartStore'

function ProductCard({ product }: { product: any }) {
  const addItem = useCartStore((state) => state.addItem)
  const displayPrice = product.discountedPrice || product.price

  return (
    <div className="bg-white rounded-lg overflow-hidden shadow hover:shadow-lg transition-shadow">
      <div className="relative h-48 bg-gray-200 overflow-hidden">
        <img
          src={product.thumbnail || 'https://placehold.co/640x640'}
          alt={product.name}
          className="w-full h-full object-cover hover:scale-110 transition-transform"
        />
        {product.discount > 0 && (
          <div className="absolute top-2 right-2 badge badge-accent">
            -{product.discount}%
          </div>
        )}
      </div>

      <div className="p-4">
        <Link to={`/products/${product._id}`}>
          <h3 className="font-semibold text-sm mb-2 hover:text-primary line-clamp-2">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-lg font-bold text-primary">
            {formatCurrencyINR(displayPrice)}
          </span>
          {product.discount > 0 && (
            <span className="text-sm text-gray-500 line-through">
              {formatCurrencyINR(product.price)}
            </span>
          )}
        </div>

        {product.rating > 0 && (
          <div className="mb-3">
            <span className="text-xs text-gray-600">★ {product.rating.toFixed(1)}</span>
          </div>
        )}

        <button
          onClick={() =>
            addItem({
              productId: product._id,
              quantity: 1,
              price: displayPrice,
              name: product.name,
              image: product.thumbnail,
            })
          }
          className="w-full btn-primary text-sm flex items-center justify-center gap-2"
        >
          <CartIcon size={16} />
          Add to Cart
        </button>
      </div>
    </div>
  )
}

export default ProductCard
