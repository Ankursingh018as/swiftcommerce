import { Link, useParams } from 'react-router-dom'

import { useProduct } from '@/hooks/useApi'
import { formatCurrencyINR } from '@/lib/currency'
import { useCartStore } from '@/stores/cartStore'

function ProductDetail() {
  const { id = '' } = useParams()
  const { data, isLoading, isError } = useProduct(id)
  const addItem = useCartStore((state) => state.addItem)
  const product = data?.data

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading product...</div>
  }

  if (isError || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-3">Product not found</h1>
          <Link to="/products" className="text-primary font-semibold hover:underline">
            Back to catalog
          </Link>
        </div>
      </div>
    )
  }

  const displayPrice = product.discountedPrice || product.price

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-10 bg-white rounded-3xl shadow-sm border p-6 lg:p-10">
          <div>
            <img
              src={product.thumbnail}
              alt={product.name}
              className="w-full h-[420px] rounded-2xl object-cover bg-gray-100"
            />
          </div>

          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-gray-500 mb-3">
              {product.category?.name || 'Collection'}
            </p>
            <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
            <p className="text-gray-600 leading-7 mb-6">{product.description}</p>

            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl font-bold text-primary">{formatCurrencyINR(displayPrice)}</span>
              {product.discount > 0 && (
                <span className="text-lg text-gray-400 line-through">{formatCurrencyINR(product.price)}</span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="rounded-2xl bg-gray-50 p-4">
                <p className="text-sm text-gray-500 mb-1">Stock</p>
                <p className="font-semibold">{product.stock} available</p>
              </div>
              <div className="rounded-2xl bg-gray-50 p-4">
                <p className="text-sm text-gray-500 mb-1">Rating</p>
                <p className="font-semibold">{product.rating?.toFixed(1) || 'New'}</p>
              </div>
            </div>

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
              className="btn-primary w-full py-4 text-base"
            >
              Add to cart
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetail
