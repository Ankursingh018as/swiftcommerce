import { useState } from 'react'
import { useProducts, useCategories } from '@/hooks/useApi'
import ProductCard from '@/components/ProductCard'
import { Filter } from 'lucide-react'

function Products() {
  const [filters, setFilters] = useState({ category: '', minPrice: '', maxPrice: '' })
  const { data: products, isLoading: productsLoading } = useProducts(filters)
  const { data: categories, isLoading: categoriesLoading } = useCategories()

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">All Products</h1>

        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <div className="w-64 bg-white p-6 rounded-lg h-fit">
            <div className="flex items-center gap-2 mb-6">
              <Filter size={20} />
              <h2 className="font-semibold">Filters</h2>
            </div>

            {/* Category Filter */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-3">Category</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                className="w-full border rounded-lg p-2 text-sm"
              >
                <option value="">All Categories</option>
                {categories?.data?.map((cat: any) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Filter */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-3">Price Range</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minPrice}
                  onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                  className="w-1/2 border rounded p-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                  className="w-1/2 border rounded p-2 text-sm"
                />
              </div>
            </div>

            <button
              onClick={() => setFilters({ category: '', minPrice: '', maxPrice: '' })}
              className="w-full text-primary text-sm font-semibold hover:underline"
            >
              Clear Filters
            </button>
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            {productsLoading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-6">
                {products?.data?.products?.map((product: any) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Products
