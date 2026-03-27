import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { formatCurrencyINR } from '@/lib/currency';
function StatCard({ label, value }) {
    return (_jsxs("div", { className: "rounded-2xl border bg-white p-6 shadow-sm", children: [_jsx("p", { className: "text-sm text-gray-500 mb-2", children: label }), _jsx("p", { className: "text-3xl font-bold text-gray-900", children: value })] }));
}
function Admin() {
    const { data: statsResponse, isLoading: statsLoading } = useQuery({
        queryKey: ['admin-stats'],
        queryFn: () => api.get('/admin/stats').then((response) => response.data),
    });
    const { data: usersResponse } = useQuery({
        queryKey: ['admin-users'],
        queryFn: () => api.get('/admin/users').then((response) => response.data),
    });
    const { data: productsResponse } = useQuery({
        queryKey: ['admin-products'],
        queryFn: () => api.get('/admin/products').then((response) => response.data),
    });
    const stats = statsResponse?.data;
    const users = usersResponse?.data || [];
    const products = productsResponse?.data || [];
    return (_jsx("div", { className: "min-h-screen bg-gray-50", children: _jsxs("div", { className: "max-w-7xl mx-auto px-4 py-10", children: [_jsxs("div", { className: "mb-8", children: [_jsx("p", { className: "text-sm uppercase tracking-[0.25em] text-gray-500 mb-3", children: "Admin" }), _jsx("h1", { className: "text-4xl font-bold", children: "Store dashboard" }), _jsx("p", { className: "text-gray-600 mt-3", children: "Live admin data from the running API, including users, products, and catalog health." })] }), statsLoading ? (_jsx("div", { className: "py-20 text-center text-gray-500", children: "Loading dashboard..." })) : (_jsxs("div", { className: "grid md:grid-cols-2 xl:grid-cols-5 gap-4 mb-10", children: [_jsx(StatCard, { label: "Products", value: stats?.totalProducts || 0 }), _jsx(StatCard, { label: "Active Products", value: stats?.activeProducts || 0 }), _jsx(StatCard, { label: "Categories", value: stats?.totalCategories || 0 }), _jsx(StatCard, { label: "Users", value: stats?.totalUsers || 0 }), _jsx(StatCard, { label: "Admins", value: stats?.adminUsers || 0 })] })), _jsxs("div", { className: "grid lg:grid-cols-2 gap-6", children: [_jsxs("section", { className: "rounded-2xl border bg-white p-6 shadow-sm", children: [_jsx("h2", { className: "text-xl font-semibold mb-4", children: "Recent users" }), _jsx("div", { className: "space-y-4", children: users.slice(0, 6).map((user) => (_jsxs("div", { className: "flex items-center justify-between border-b pb-4 last:border-b-0", children: [_jsxs("div", { children: [_jsxs("p", { className: "font-medium", children: [user.firstName, " ", user.lastName] }), _jsx("p", { className: "text-sm text-gray-500", children: user.email })] }), _jsx("span", { className: "badge badge-primary", children: user.role })] }, user._id))) })] }), _jsxs("section", { className: "rounded-2xl border bg-white p-6 shadow-sm", children: [_jsx("h2", { className: "text-xl font-semibold mb-4", children: "Catalog snapshot" }), _jsx("div", { className: "space-y-4", children: products.slice(0, 6).map((product) => (_jsxs("div", { className: "flex items-center gap-4 border-b pb-4 last:border-b-0", children: [_jsx("img", { src: product.thumbnail, alt: product.name, className: "h-16 w-16 rounded-xl object-cover bg-gray-100" }), _jsxs("div", { className: "flex-1", children: [_jsx("p", { className: "font-medium", children: product.name }), _jsxs("p", { className: "text-sm text-gray-500", children: [formatCurrencyINR(product.discountedPrice || product.price), " \u2022 Stock ", product.stock] })] }), product.isFeatured && _jsx("span", { className: "badge badge-accent", children: "Featured" })] }, product._id))) })] })] })] }) }));
}
export default Admin;
