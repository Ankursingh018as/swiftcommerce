import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useParams } from 'react-router-dom';
import { useProduct } from '@/hooks/useApi';
import { formatCurrencyINR } from '@/lib/currency';
import { useCartStore } from '@/stores/cartStore';
function ProductDetail() {
    const { id = '' } = useParams();
    const { data, isLoading, isError } = useProduct(id);
    const addItem = useCartStore((state) => state.addItem);
    const product = data?.data;
    if (isLoading) {
        return _jsx("div", { className: "min-h-screen flex items-center justify-center", children: "Loading product..." });
    }
    if (isError || !product) {
        return (_jsx("div", { className: "min-h-screen flex items-center justify-center px-4", children: _jsxs("div", { className: "text-center", children: [_jsx("h1", { className: "text-3xl font-bold mb-3", children: "Product not found" }), _jsx(Link, { to: "/products", className: "text-primary font-semibold hover:underline", children: "Back to catalog" })] }) }));
    }
    const displayPrice = product.discountedPrice || product.price;
    return (_jsx("div", { className: "min-h-screen bg-gray-50 py-10", children: _jsx("div", { className: "max-w-6xl mx-auto px-4", children: _jsxs("div", { className: "grid lg:grid-cols-2 gap-10 bg-white rounded-3xl shadow-sm border p-6 lg:p-10", children: [_jsx("div", { children: _jsx("img", { src: product.thumbnail, alt: product.name, className: "w-full h-[420px] rounded-2xl object-cover bg-gray-100" }) }), _jsxs("div", { children: [_jsx("p", { className: "text-sm uppercase tracking-[0.25em] text-gray-500 mb-3", children: product.category?.name || 'Collection' }), _jsx("h1", { className: "text-4xl font-bold mb-4", children: product.name }), _jsx("p", { className: "text-gray-600 leading-7 mb-6", children: product.description }), _jsxs("div", { className: "flex items-center gap-3 mb-6", children: [_jsx("span", { className: "text-3xl font-bold text-primary", children: formatCurrencyINR(displayPrice) }), product.discount > 0 && (_jsx("span", { className: "text-lg text-gray-400 line-through", children: formatCurrencyINR(product.price) }))] }), _jsxs("div", { className: "grid grid-cols-2 gap-4 mb-8", children: [_jsxs("div", { className: "rounded-2xl bg-gray-50 p-4", children: [_jsx("p", { className: "text-sm text-gray-500 mb-1", children: "Stock" }), _jsxs("p", { className: "font-semibold", children: [product.stock, " available"] })] }), _jsxs("div", { className: "rounded-2xl bg-gray-50 p-4", children: [_jsx("p", { className: "text-sm text-gray-500 mb-1", children: "Rating" }), _jsx("p", { className: "font-semibold", children: product.rating?.toFixed(1) || 'New' })] })] }), _jsx("button", { onClick: () => addItem({
                                    productId: product._id,
                                    quantity: 1,
                                    price: displayPrice,
                                    name: product.name,
                                    image: product.thumbnail,
                                }), className: "btn-primary w-full py-4 text-base", children: "Add to cart" })] })] }) }) }));
}
export default ProductDetail;
