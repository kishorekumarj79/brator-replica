import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useStore } from '../context/StoreContext'
import { cdn } from '../lib'

// cart-notification (.cart-tostare-wrapper .cart-notification) — values from the live theme
export default function CartNotification() {
  const { notice, closeNotice, count, cartError, clearCartError } = useCart()
  const { getProduct } = useStore()
  const ref = useRef(null)
  const nav = useNavigate()
  const p = notice && getProduct(notice.handle)
  const name = p ? (p.title.length > 32 ? p.title.slice(0, 32) + '...' : p.title) : ''

  // like Dawn's cart-notification: a click outside closes it
  useEffect(() => {
    if (!notice) return
    const off = (e) => { if (ref.current && !ref.current.contains(e.target)) closeNotice() }
    const t = setTimeout(() => document.addEventListener('click', off), 0)
    return () => { clearTimeout(t); document.removeEventListener('click', off) }
  }, [notice, closeNotice])

  useEffect(() => {
    if (!cartError) return
    const t = setTimeout(() => clearCartError(), 4500)
    return () => clearTimeout(t)
  }, [cartError, clearCartError])

  return (
    <>
      {cartError && (
        <div role="alert" className="fixed right-5 top-5 z-50 flex max-w-[360px] items-center justify-between gap-3 rounded-[5px] border border-primary bg-[#fff5f3] px-4 py-3 text-[14px] font-medium text-black shadow-lg">
          <span>{cartError}</span>
          <button type="button" onClick={clearCartError} aria-label="Dismiss error" className="text-primary font-bold">×</button>
        </div>
      )}
      <div ref={ref} role="dialog" aria-modal="true" aria-label="Item added to your cart"
        className={`fixed right-5 z-[9] ml-5 w-[calc(100%-40px)] max-w-[320px] rounded-[5px] border border-black bg-black px-5 pb-[5px] pt-5 transition-all duration-300 ${notice ? 'visible top-5 opacity-100' : 'invisible -top-10 opacity-0'}`}>
        <div className="relative">
          <p className="m-0 flex items-center justify-center text-[14px] leading-[28px] text-white">
            <svg viewBox="0 0 12 9" fill="none" className="mr-[10px] h-4 w-4 text-white" aria-hidden="true"><path fillRule="evenodd" clipRule="evenodd" d="M11.35.643a.5.5 0 01.006.707l-6.77 6.886a.5.5 0 01-.719-.006L.638 4.845a.5.5 0 11.724-.69l2.872 3.011 6.41-6.517a.5.5 0 01.707-.006h-.001z" fill="currentColor" /></svg>
            Item added to your cart
          </p>
          <button type="button" onClick={closeNotice} aria-label="Close" className="absolute -right-[10px] -top-[10px] flex h-5 w-5 items-center justify-center rounded-full bg-transparent p-0 text-primary">
            <svg viewBox="0 0 16 16" className="h-4 w-4 fill-white" aria-hidden="true"><path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z" /></svg>
          </button>
        </div>
        {p && (
          <div className="my-[10px] flex items-center justify-start">
            <img src={cdn(p.images[0], 140)} alt={p.title} className="h-[70px] w-auto rounded-[5px]" />
            <h3 className="relative ml-5 text-[16px] font-medium leading-[20px] text-white">{name}</h3>
          </div>
        )}
        <div className="mt-[15px] flex items-start justify-around gap-[5px] border-t border-white pb-[15px] pt-5">
          <Link to="/cart" onClick={closeNotice} className="hk rounded-[4px] border-2 border-black bg-black p-[10px] text-[13px] font-medium capitalize leading-[19px] text-white transition-all duration-300">{`View my cart (${count})`}</Link>
          <button onClick={() => { closeNotice(); nav('/checkout') }} className="min-w-[100px] rounded-[4px] border-2 border-white bg-black p-[10px] font-arial text-[13px] font-medium capitalize leading-[19px] text-white shadow-none transition-all duration-300">Check out</button>
        </div>
      </div>
    </>
  )
}
