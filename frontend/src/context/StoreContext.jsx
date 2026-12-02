import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refreshCatalog = useCallback(async () => {
    try {
      setError(null)
      const [prodRes, catRes] = await Promise.all([
        api.get('/products', { params: { limit: 200 } }),
        api.get('/categories'),
      ])
      setProducts(prodRes.data.products || [])
      setCategories(catRes.data.categories || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load store catalog.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshCatalog()
  }, [refreshCatalog])

  const value = useMemo(() => {
    const getProduct = (handle) => products.find((p) => p.handle === handle)
    const getCategory = (slugOrName) =>
      categories.find(
        (c) =>
          c.slug === String(slugOrName).toLowerCase() ||
          c.name.toLowerCase() === String(slugOrName).toLowerCase()
      )
    const inCollection = (handle) =>
      products.filter(
        (p) =>
          p.collections?.includes(String(handle).toLowerCase()) ||
          p.categorySlug === String(handle).toLowerCase()
      )
    const byHandles = (handles) => handles.map(getProduct).filter(Boolean)

    return {
      products,
      categories,
      loading,
      error,
      refreshCatalog,
      getProduct,
      getCategory,
      inCollection,
      byHandles,
    }
  }, [products, categories, loading, error, refreshCatalog])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => useContext(StoreContext)
