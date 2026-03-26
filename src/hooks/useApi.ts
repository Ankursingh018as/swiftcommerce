import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'

// Products Hooks
export const useProducts = (params?: any) =>
  useQuery({
    queryKey: ['products', params],
    queryFn: () => api.get('/products', { params }).then((r) => r.data),
  })

export const useProduct = (id: string) =>
  useQuery({
    queryKey: ['product', id],
    queryFn: () => api.get(`/products/${id}`).then((r) => r.data),
    enabled: !!id,
  })

// Categories Hooks
export const useCategories = () =>
  useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then((r) => r.data),
  })

// Auth Hooks
export const useLogin = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (credentials: any) =>
      api.post('/users/login', credentials).then((r) => r.data),
    onSuccess: (data) => {
      localStorage.setItem('auth_token', data.token)
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
  })
}

export const useRegister = () =>
  useMutation({
    mutationFn: (data: any) =>
      api.post('/users/register', data).then((r) => r.data),
  })

export const useCurrentUser = () =>
  useQuery({
    queryKey: ['user'],
    queryFn: () => api.get('/users/me').then((r) => r.data),
    retry: false,
  })

// Cart Hooks
export const useCart = () =>
  useQuery({
    queryKey: ['cart'],
    queryFn: () => api.get('/cart').then((r) => r.data),
    retry: false,
  })

export const useAddToCart = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (item: any) =>
      api.post('/cart/items', item).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

export const useRemoveFromCart = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ productId, variantId }: any) =>
      api.delete(`/cart/items/${productId}`, { params: { variantId } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}
