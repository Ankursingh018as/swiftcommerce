import { useProducts } from '@/hooks/useApi'
import ProductCard from '@/components/ProductCard'
import { ShoppingCart } from 'lucide-react'

function Home() {
  const { data, isLoading } = useProducts({ limit: 8 })

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary to-secondary text-white py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Welcome to SwiftCart
          </h1>
          <p className="text-lg md:text-xl mb-8 opacity-90">
            Discover the latest fashion trends at unbeatable prices
          </p>
          <a
            href="/products"
            className="inline-block bg-white text-primary px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Shop Now
          </a>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-12 text-center">Featured Products</h2>

          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {data?.data?.products?.map((product: any) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <ShoppingCart className="w-12 h-12 mx-auto text-primary mb-4" />
              <h3 className="font-semibold mb-2">Easy Shopping</h3>
              <p className="text-gray-600 text-sm">
                Enjoy a seamless shopping experience with our intuitive interface
              </p>
            </div>
            <div className="text-center">
              <ShoppingCart className="w-12 h-12 mx-auto text-secondary mb-4" />
              <h3 className="font-semibold mb-2">Fast Delivery</h3>
              <p className="text-gray-600 text-sm">
                Get your orders delivered quickly and securely to your doorstep
              </p>
            </div>
            <div className="text-center">
              <ShoppingCart className="w-12 h-12 mx-auto text-accent mb-4" />
              <h3 className="font-semibold mb-2">Best Prices</h3>
              <p className="text-gray-600 text-sm">
                Find the best deals and exclusive offers on all fashion items
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
