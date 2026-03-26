import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface CartItem {
  productId: string
  variantId?: string
  quantity: number
  price: number
  name: string
  image?: string
}

interface CartState {
  items: CartItem[]
  totalPrice: number
  totalQty: number
  addItem: (item: CartItem) => void
  removeItem: (productId: string, variantId?: string) => void
  updateQuantity: (productId: string, quantity: number, variantId?: string) => void
  clearCart: () => void
  calculateTotals: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      totalPrice: 0,
      totalQty: 0,

      addItem: (item) =>
        set((state) => {
          const existingItem = state.items.find(
            (i) => i.productId === item.productId && i.variantId === item.variantId
          )

          let newItems
          if (existingItem) {
            newItems = state.items.map((i) =>
              i.productId === item.productId && i.variantId === item.variantId
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            )
          } else {
            newItems = [...state.items, item]
          }

          const totalQty = newItems.reduce((sum, item) => sum + item.quantity, 0)
          const totalPrice = newItems.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
          )

          return { items: newItems, totalQty, totalPrice }
        }),

      removeItem: (productId, variantId) =>
        set((state) => {
          const newItems = state.items.filter(
            (item) =>
              item.productId !== productId || item.variantId !== variantId
          )

          const totalQty = newItems.reduce((sum, item) => sum + item.quantity, 0)
          const totalPrice = newItems.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
          )

          return { items: newItems, totalQty, totalPrice }
        }),

      updateQuantity: (productId, quantity, variantId) =>
        set((state) => {
          const newItems = state.items.map((item) =>
            item.productId === productId && item.variantId === variantId
              ? { ...item, quantity }
              : item
          )

          const totalQty = newItems.reduce((sum, item) => sum + item.quantity, 0)
          const totalPrice = newItems.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
          )

          return { items: newItems, totalQty, totalPrice }
        }),

      clearCart: () =>
        set({ items: [], totalPrice: 0, totalQty: 0 }),

      calculateTotals: () =>
        set((state) => {
          const totalQty = state.items.reduce((sum, item) => sum + item.quantity, 0)
          const totalPrice = state.items.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
          )
          return { totalQty, totalPrice }
        }),
    }),
    {
      name: 'cart-store',
    }
  )
)
