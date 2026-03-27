import { useQuery } from '@tanstack/react-query'

import api from '@/lib/api'
import { formatCurrencyINR } from '@/lib/currency'

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      <p className="text-sm text-gray-500 mb-2">{label}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
    </div>
  )
}

function Admin() {
  const { data: statsResponse, isLoading: statsLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api.get('/admin/stats').then((response) => response.data),
  })

  const { data: usersResponse } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => api.get('/admin/users').then((response) => response.data),
  })

  const { data: productsResponse } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => api.get('/admin/products').then((response) => response.data),
  })

  const stats = statsResponse?.data
  const users = usersResponse?.data || []
  const products = productsResponse?.data || []

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="mb-8">
          <p className="text-sm uppercase tracking-[0.25em] text-gray-500 mb-3">Admin</p>
          <h1 className="text-4xl font-bold">Store dashboard</h1>
          <p className="text-gray-600 mt-3">
            Live admin data from the running API, including users, products, and catalog health.
          </p>
        </div>

        {statsLoading ? (
          <div className="py-20 text-center text-gray-500">Loading dashboard...</div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-4 mb-10">
            <StatCard label="Products" value={stats?.totalProducts || 0} />
            <StatCard label="Active Products" value={stats?.activeProducts || 0} />
            <StatCard label="Categories" value={stats?.totalCategories || 0} />
            <StatCard label="Users" value={stats?.totalUsers || 0} />
            <StatCard label="Admins" value={stats?.adminUsers || 0} />
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-6">
          <section className="rounded-2xl border bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Recent users</h2>
            <div className="space-y-4">
              {users.slice(0, 6).map((user: any) => (
                <div key={user._id} className="flex items-center justify-between border-b pb-4 last:border-b-0">
                  <div>
                    <p className="font-medium">{user.firstName} {user.lastName}</p>
                    <p className="text-sm text-gray-500">{user.email}</p>
                  </div>
                  <span className="badge badge-primary">{user.role}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Catalog snapshot</h2>
            <div className="space-y-4">
              {products.slice(0, 6).map((product: any) => (
                <div key={product._id} className="flex items-center gap-4 border-b pb-4 last:border-b-0">
                  <img
                    src={product.thumbnail}
                    alt={product.name}
                    className="h-16 w-16 rounded-xl object-cover bg-gray-100"
                  />
                  <div className="flex-1">
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-gray-500">
                      {formatCurrencyINR(product.discountedPrice || product.price)} • Stock {product.stock}
                    </p>
                  </div>
                  {product.isFeatured && <span className="badge badge-accent">Featured</span>}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default Admin
