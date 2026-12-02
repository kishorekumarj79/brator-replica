import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../api/client'
import { useAuth } from './AuthContext'
import { useStore } from './StoreContext'

const CartContext = createContext(null)
const KEY = 'brator-cart-v2'
const WKEY = 'brator-wishlist'
const load = (k) => {
  try {
    return JSON.parse(localStorage.getItem(k)) || []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const { getProduct } = useStore()

  const [items, setItems] = useState(() => load(KEY))
  const [serverCart, setServerCart] = useState(null)
  const [wishlist, setWishlist] = useState(() => load(WKEY))
  const [wishlistProducts, setWishlistProducts] = useState([])
  const [miniOpen, setMiniOpen] = useState(false)
  const [adding, setAdding] = useState(null)
  const [notice, setNotice] = useState(null)
  const [cartError, setCartError] = useState('')
  const syncedAuthRef = useRef(false)

  useEffect(() => {
    if (!isAuthenticated) {
      try {
        localStorage.setItem(KEY, JSON.stringify(items))
      } catch {
        // storage unavailable
      }
    }
  }, [items, isAuthenticated])

  useEffect(() => {
    if (!isAuthenticated) {
      try {
        localStorage.setItem(WKEY, JSON.stringify(wishlist))
      } catch {
        // storage unavailable
      }
    }
  }, [wishlist, isAuthenticated])

  const fetchServerCartAndWishlist = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const [cartRes, wishRes] = await Promise.all([api.get('/cart'), api.get('/wishlist')])
      setServerCart(cartRes.data)
      setWishlist(wishRes.data.handles || [])
      setWishlistProducts(wishRes.data.products || [])
    } catch {
      // handled gracefully
    }
  }, [isAuthenticated])

  // Sync guest localStorage cart & wishlist to MongoDB when customer logs in
  useEffect(() => {
    if (!isAuthenticated) {
      syncedAuthRef.current = false
      setServerCart(null)
      setWishlist(load(WKEY))
      setWishlistProducts([])
      return
    }
    if (syncedAuthRef.current) return
    syncedAuthRef.current = true

    const syncGuestData = async () => {
      const guestCart = load(KEY)
      const guestWish = load(WKEY)

      for (const gItem of guestCart) {
        try {
          await api.post('/cart', {
            handle: gItem.handle,
            variantId: gItem.variantId,
            quantity: gItem.qty || 1,
          })
        } catch {
          // ignore items that exceed stock or are unavailable
        }
      }
      for (const wHandle of guestWish) {
        try {
          await api.post('/wishlist', { handle: wHandle })
        } catch {
          // ignore
        }
      }

      try {
        localStorage.removeItem(KEY)
        localStorage.removeItem(WKEY)
      } catch {
        // ignore
      }
      setItems([])
      await fetchServerCartAndWishlist()
    }

    syncGuestData()
  }, [isAuthenticated, fetchServerCartAndWishlist])

  const apiValue = useMemo(() => {
    const lines = isAuthenticated
      ? (serverCart?.items || []).map((i) => ({
          ...i,
          qty: i.quantity ?? i.qty,
        }))
      : items
          .map((i) => {
            const product = getProduct(i.handle)
            const variant =
              product?.variants?.find((v) => String(v.id) === String(i.variantId)) ||
              product?.variants?.[0]
            return product && variant ? { ...i, product, variant } : null
          })
          .filter(Boolean)

    const count = isAuthenticated ? serverCart?.count || 0 : lines.reduce((n, l) => n + l.qty, 0)
    const subtotal = isAuthenticated
      ? serverCart?.subtotal || 0
      : lines.reduce((n, l) => n + l.qty * l.variant.price, 0)

    const resolvedWishlistProducts = isAuthenticated
      ? wishlistProducts
      : wishlist.map(getProduct).filter(Boolean)

    return {
      lines,
      count,
      subtotal,
      wishlist,
      wishlistProducts: resolvedWishlistProducts,
      miniOpen,
      setMiniOpen,
      adding,
      notice,
      cartError,
      clearCartError: () => setCartError(''),
      closeNotice: () => setNotice(null),
      refreshCart: fetchServerCartAndWishlist,
      async add(handle, variantId, qty = 1) {
        if (adding) return false
        setCartError('')
        setAdding(variantId)
        setNotice(null)

        if (isAuthenticated) {
          try {
            const product = getProduct(handle)
            const { data } = await api.post('/cart', {
              productId: product?._id,
              handle,
              variantId: String(variantId),
              quantity: qty,
            })
            setServerCart(data)
            setAdding(null)
            setMiniOpen(false)
            setNotice({ handle, variantId })
            return true
          } catch (err) {
            setAdding(null)
            setCartError(err.response?.data?.message || 'Unable to add item to cart.')
            return false
          }
        }

        // Guest cart with live stock check
        const product = getProduct(handle)
        const existing = items.find((i) => String(i.variantId) === String(variantId))
        const nextQty = (existing ? existing.qty : 0) + qty
        if (product && typeof product.stockQuantity === 'number') {
          if (product.stockQuantity <= 0) {
            setAdding(null)
            setCartError(`"${product.name}" is out of stock.`)
            return false
          }
          if (nextQty > product.stockQuantity) {
            setAdding(null)
            setCartError(`Only ${product.stockQuantity} unit(s) of "${product.name}" available in stock.`)
            return false
          }
        }

        await new Promise((r) => setTimeout(r, 450))
        setItems((cur) => {
          const hit = cur.find((i) => String(i.variantId) === String(variantId))
          return hit
            ? cur.map((i) => (i === hit ? { ...i, qty: i.qty + qty } : i))
            : [...cur, { handle, variantId: String(variantId), qty }]
        })
        setAdding(null)
        setMiniOpen(false)
        setNotice({ handle, variantId })
        return true
      },
      async setQty(variantId, qty) {
        setCartError('')
        if (isAuthenticated) {
          try {
            const { data } = await api.put(`/cart/${encodeURIComponent(variantId)}`, { quantity: qty })
            setServerCart(data)
          } catch (err) {
            setCartError(err.response?.data?.message || 'Unable to update quantity.')
          }
          return
        }
        const line = lines.find((l) => String(l.variantId) === String(variantId))
        if (qty > 0 && line?.product && qty > line.product.stockQuantity) {
          setCartError(`Only ${line.product.stockQuantity} unit(s) available in stock.`)
          return
        }
        setItems((cur) =>
          qty <= 0
            ? cur.filter((i) => String(i.variantId) !== String(variantId))
            : cur.map((i) => (String(i.variantId) === String(variantId) ? { ...i, qty } : i))
        )
      },
      async remove(variantId) {
        setCartError('')
        if (isAuthenticated) {
          try {
            const { data } = await api.delete(`/cart/${encodeURIComponent(variantId)}`)
            setServerCart(data)
          } catch {
            // ignore
          }
          return
        }
        setItems((cur) => cur.filter((i) => String(i.variantId) !== String(variantId)))
      },
      async clear() {
        if (isAuthenticated) {
          try {
            const { data } = await api.delete('/cart')
            setServerCart(data)
          } catch {
            // ignore
          }
          return
        }
        setItems([])
      },
      async toggleWish(handle) {
        if (isAuthenticated) {
          const isWished = wishlist.includes(handle)
          try {
            const res = isWished
              ? await api.delete(`/wishlist/${encodeURIComponent(handle)}`)
              : await api.post('/wishlist', { handle })
            setWishlist(res.data.handles || [])
            setWishlistProducts(res.data.products || [])
          } catch {
            // ignore
          }
          return
        }
        setWishlist((w) => (w.includes(handle) ? w.filter((h) => h !== handle) : [...w, handle]))
      },
    }
  }, [
    isAuthenticated,
    serverCart,
    items,
    wishlist,
    wishlistProducts,
    miniOpen,
    adding,
    notice,
    cartError,
    getProduct,
    fetchServerCartAndWishlist,
  ])

  return <CartContext.Provider value={apiValue}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
