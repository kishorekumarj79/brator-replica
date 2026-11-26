import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getProduct } from '../lib'

const CartContext = createContext(null)
const KEY = 'brator-cart-v2'
const WKEY = 'brator-wishlist'
const load = (k) => { try { return JSON.parse(localStorage.getItem(k)) || [] } catch { return [] } }

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => load(KEY))
  const [wishlist, setWishlist] = useState(() => load(WKEY))
  const [miniOpen, setMiniOpen] = useState(false)
  const [adding, setAdding] = useState(null) // variant id currently being added (button loading state)
  const [notice, setNotice] = useState(null) // { handle, variantId } shown in the "Item added to your cart" toast

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(items)) } catch { /* storage unavailable */ } }, [items])
  useEffect(() => { try { localStorage.setItem(WKEY, JSON.stringify(wishlist)) } catch { /* storage unavailable */ } }, [wishlist])

  const api = useMemo(() => {
    const lines = items.map((i) => {
      const product = getProduct(i.handle)
      const variant = product?.variants.find((v) => v.id === i.variantId)
      return product && variant ? { ...i, product, variant } : null
    }).filter(Boolean)
    return {
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => n + l.qty * l.variant.price, 0),
      wishlist, miniOpen, setMiniOpen, adding, notice,
      closeNotice: () => setNotice(null),
      // Like the theme: the button shows a loading spinner while the item is added, then the
      // cart notification slides in at the top right (the mini cart opens only from the header icon).
      add(handle, variantId, qty = 1) {
        if (adding) return
        setAdding(variantId)
        setNotice(null)
        setTimeout(() => {
          setItems((cur) => {
            const hit = cur.find((i) => i.variantId === variantId)
            return hit ? cur.map((i) => (i === hit ? { ...i, qty: i.qty + qty } : i)) : [...cur, { handle, variantId, qty }]
          })
          setAdding(null)
          setMiniOpen(false)
          setNotice({ handle, variantId })
        }, 800)
      },
      setQty(variantId, qty) { setItems((cur) => (qty <= 0 ? cur.filter((i) => i.variantId !== variantId) : cur.map((i) => (i.variantId === variantId ? { ...i, qty } : i)))) },
      remove(variantId) { setItems((cur) => cur.filter((i) => i.variantId !== variantId)) },
      clear() { setItems([]) },
      toggleWish(handle) { setWishlist((w) => (w.includes(handle) ? w.filter((h) => h !== handle) : [...w, handle])) },
    }
  }, [items, wishlist, miniOpen, adding, notice])

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
