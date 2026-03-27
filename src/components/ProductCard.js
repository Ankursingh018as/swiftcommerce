import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { ShoppingCart as CartIcon } from 'lucide-react';
import { formatCurrencyINR } from '@/lib/currency';
import { useCartStore } from '@/stores/cartStore';
function ProductCard({ product }) {
    const addItem = useCartStore((state) => state.addItem);
    const displayPrice = product.discountedPrice || product.price;
        return (_jsxs("div", { className: "bg-white rounded-lg overflow-hidden shadow hover:shadow-lg transition-shadow", children: [_jsxs("div", { className: "relative h-48 bg-gray-200 overflow-hidden", children: [_jsx("img", { src: product.thumbnail || 'https://placehold.co/640x640', alt: product.name, className: "w-full h-full object-cover hover:scale-110 transition-transform" }), product.discount > 0 && (_jsxs("div", { className: "absolute top-2 right-2 badge badge-accent", children: ["-", product.discount, "%"] }))] }), _jsxs("div", { className: "p-4", children: [_jsx(Link, { to: `/products/${product._id}`, children: _jsx("h3", { className: "font-semibold text-sm mb-2 hover:text-primary line-clamp-2", children: product.name }) }), _jsxs("div", { className: "flex items-baseline gap-2 mb-3", children: [_jsx("span", { className: "text-lg font-bold text-primary", children: formatCurrencyINR(displayPrice) }), product.discount > 0 && (_jsx("span", { className: "text-sm text-gray-500 line-through", children: formatCurrencyINR(product.price) }))] }), product.rating > 0 && (_jsx("div", { className: "mb-3", children: _jsxs("span", { className: "text-xs text-gray-600", children: ["\u2605 ", product.rating.toFixed(1)] }) })), _jsxs("button", { onClick: () => addItem({
                            productId: product._id,
                            quantity: 1,
                            price: displayPrice,
                            name: product.name,
                            image: product.thumbnail,
                        }), className: "w-full btn-primary text-sm flex items-center justify-center gap-2", children: [_jsx(CartIcon, { size: 16 }), "Add to Cart"] })] })] }));
}
export default ProductCard;
