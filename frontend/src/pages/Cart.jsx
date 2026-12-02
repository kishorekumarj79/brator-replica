import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import site from '../data/site.json'
import ProductCard from '../components/ProductCard'
import { ChevronLeft, ChevronRight } from '../components/Bits'
import { useCart } from '../context/CartContext'
import { useStore } from '../context/StoreContext'
import { cdn, money, productUrl } from '../lib'

// .brator-cart-list-items-qty — on the original the cart page quantity is a plain number box (no +/- buttons)
function Qty({ value, max, onChange, label }) {
  return (
    <div className="relative w-full max-w-[100px] rounded-[3px] border-[0.667px] border-input bg-white">
      <input type="number" min="0" max={max} value={value} onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))} aria-label={label}
        className="block h-[41px] w-full bg-white p-[13px] text-center text-[13.3333px] text-black outline-none" />
    </div>
  )
}

// .brator-app-area (Shopping Faster with Brator App)
export function AppStrip({ title = 'Shopping Faster with Brator App', text = 'Download and experience our app today', textW = 'max-w-[296px]', narrow = false, bg = site.assets.appScreen, buttons }) {
  return (
    <section>
      <div className={`container-b ${narrow ? 'xxl:max-w-[1169px]' : ''}`}>
        <div className="mt-5 flex flex-col items-start justify-between gap-6 rounded-[8px] bg-soft bg-no-repeat px-[30px] py-[40px] md:flex-row md:items-center md:px-[85px] md:py-[65px]" style={bg ? { backgroundImage: `url(${cdn(bg, 900)})`, backgroundPosition: 'center' } : undefined}>
          <div className={textW}>
            <h2 className="relative mb-[10px] text-[32px] font-bold leading-[38.4px]">{title}</h2>
            <p className="mb-[15px]">{text}</p>
          </div>
          <div className="flex max-w-[350px] flex-wrap text-right">
            {buttons || (
              <>
                <a href="#_" className="mb-[10px] grid w-full"><img src={cdn(site.assets.appStore, 380)} alt="Download on the App Store" width="190" height="59" /></a>
                <a href="#_" className="grid w-full"><img src={cdn(site.assets.playStore, 380)} alt="Get it on Google Play" width="190" height="59" /></a>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Cart() {
  const { lines, subtotal, setQty, remove, cartError } = useCart()
  const { inCollection } = useStore()
  const [note, setNote] = useState(() => {
    try { return sessionStorage.getItem('brator_order_note') || '' } catch { return '' }
  })
  const nav = useNavigate()
  const strip = useRef(null)
  const scroll = (d) => { const el = strip.current; el.scrollBy({ left: d * (el.firstChild?.offsetWidth + 30 || el.clientWidth), behavior: 'smooth' }) }
  const deals = inCollection('deals-of-the-week')

  useEffect(() => {
    try { sessionStorage.setItem('brator_order_note', note) } catch { /* ignore */ }
  }, [note])

  return (
    <>
      <div className="py-[30px] md:py-[80px]">
        <div className="container-b"><h3 className="text-[40px] font-bold leading-[48px] md:text-[72px] md:leading-[86.4px]">Shopping Cart</h3></div>
      </div>
      <div className="container-b">
        {cartError && (
          <div className="mb-6 rounded-[4px] border border-primary bg-[#fff5f3] px-4 py-3 text-[14px] font-medium text-primary">
            {cartError}
          </div>
        )}
        {lines.length === 0 ? (
          <Link to="/collections/all" className="mb-[10px] inline-block h-[52px] rounded-[4px] border-2 border-primary bg-primary px-5 py-[15px] text-[16px] font-bold capitalize leading-[16px] text-white btn-anim">Your cart is empty — Shop Now</Link>
        ) : (
          <form onSubmit={(e) => e.preventDefault()} className="xl:pr-[70px]">
            <div className="mb-10"><h3 className="text-[24px] font-semibold leading-[28.8px]">Your Cart</h3></div>
            <div className="relative">
              <div className="relative hidden items-center justify-start border-t-[0.667px] border-line py-5 md:flex">
                {['product', 'price', 'qty', 'subtotal'].map((h, i) => (
                  <div key={h} className={['flex w-full max-w-[400px]', 'w-full max-w-[160px]', 'w-full max-w-[170px]', ''][i]}><h6 className="text-[13px] font-normal uppercase leading-[15.6px] text-muted">{h}</h6></div>
                ))}
              </div>
              {lines.map((l) => (
                <div key={l.variantId} className="relative flex flex-wrap items-center justify-start border-t-[0.667px] border-line py-5 md:flex-nowrap">
                  <div className="mb-5 flex w-full max-w-full items-center justify-start md:mb-0 md:max-w-[400px]">
                    <div className="mr-5 w-[120px] shrink-0"><Link to={productUrl(l.product)} className="grid"><img src={cdn(l.product.images[0], 300)} alt={l.product.title} className="block" /></Link></div>
                    <div>
                      <h5><Link to={productUrl(l.product)} className="hover-ul mt-[10px] inline-block text-[15px] font-normal uppercase leading-[32px] text-black">{l.product.title}</Link></h5>
                      <p className="m-0 text-[12px] leading-[28px] text-muted">{l.product.vendor || l.product.brand}</p>
                      <Link to={productUrl(l.product)} className="mt-[10px] inline-block text-[12px] uppercase leading-[32px] text-black hover:text-[#0066ff]">Edit</Link>
                    </div>
                  </div>
                  <div className="mb-[10px] flex w-full max-w-full md:mb-0 md:block md:max-w-[160px]">
                    <span className="mr-[10px] font-medium md:hidden">Price:</span>
                    <p className="m-0 flex items-end text-[15px] leading-[28px] text-black">{money(l.variant.price)}</p>
                  </div>
                  <div className="mb-[10px] w-full max-w-full md:mb-0 md:max-w-[170px]"><Qty value={l.qty} max={l.product.stockQuantity} label={'Quantity for ' + l.product.title} onChange={(n) => setQty(l.variantId, n)} /></div>
                  <div className="flex">
                    <span className="mr-[10px] font-medium md:hidden">Total Price:</span>
                    <span className="flex text-[16px] leading-[32px] text-black">{money(l.variant.price * l.qty)}</span>
                  </div>
                  <div className="absolute right-0 top-0 flex h-full items-center md:top-[-50px] xxxl:top-0">
                    <a href="#_" onClick={(e) => { e.preventDefault(); remove(l.variantId) }} aria-label={'Remove ' + l.product.title} className="hk text-[#adadad]">
                      <svg viewBox="0 0 16 16" className="h-4 w-4 fill-current"><path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z" /></svg>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </form>
        )}
      </div>

      <div className="mt-[50px]">
        <div className="container-b">
          <div className="row-b justify-end">
            {/* .brator-deal-product-slider.cart-page-slider */}
            <div className="w-full px-3 pt-[30px] xl:w-2/3">
              <div className="relative mb-[50px] flex items-center justify-between">
                <h2 className="relative mr-[35px] text-[30px] font-semibold leading-[36px]">Deals of The Week</h2>
                <div className="flex gap-2">
                  <button onClick={() => scroll(-1)} aria-label="Previous" className="flex h-[27px] w-[27px] items-center justify-center rounded-[4px] bg-[#f0f0f0] arrow-anim"><ChevronLeft className="text-[12px]" /></button>
                  <button onClick={() => scroll(1)} aria-label="Next" className="flex h-[27px] w-[27px] items-center justify-center rounded-[4px] bg-[#f0f0f0] arrow-anim"><ChevronRight className="text-[12px]" /></button>
                </div>
              </div>
              <div ref={strip} className="no-scrollbar flex snap-x gap-[30px] overflow-x-auto">
                {deals.map((p) => <div key={p.handle} className="w-full shrink-0 snap-start sm:w-[calc((100%-30px)/2)] md:w-[calc((100%-60px)/3)]"><ProductCard p={p} /></div>)}
              </div>
            </div>
            {/* .cart-total-area */}
            <div className="w-full px-3 xl:w-1/3">
              <div className="mt-[30px] rounded-[3px] bg-soft px-10 pb-[50px] pt-10">
                <div className="mb-5 border-b-[0.667px] border-line pb-[10px]"><h2 className="relative text-[24px] font-medium leading-[28.8px]">Order Summary</h2></div>
                <label htmlFor="CartNote" className="mb-[10px] inline font-semibold">Order special instructions</label>
                <textarea id="CartNote" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Order special instructions"
                  className="mb-5 mt-[14px] block h-[90px] w-full resize-y rounded-[3px] border-[0.667px] border-[#6a6a6d] bg-white p-[15px] text-left font-sans text-[13.3333px] outline-none" />
                <div className="flex items-center justify-between"><p className="m-0">Taxes and shipping calculated at checkout</p></div>
                <div className="mt-5 flex items-center justify-between">
                  <p className="m-0 text-[20px] font-medium leading-[30px] text-black">Subtotal</p>
                  <span className="text-[20px] font-medium leading-[30px]">{money(subtotal, true)}</span>
                </div>
                <div className="my-[17px] border-b-[0.667px] border-line pb-[30px]">
                  <button disabled={!lines.length} onClick={() => nav('/checkout')}
                    className="inline-block h-[52px] w-full rounded-[4px] border-2 border-primary bg-primary px-5 py-[15px] text-[16px] font-bold capitalize leading-[16px] text-white disabled:opacity-50 disabled:hover:border-primary disabled:hover:bg-primary btn-anim">Check out</button>
                </div>
                <p className="mb-5">Accept Payment Methods</p>
                <div className="flex items-center justify-start"><img src={cdn(site.assets.payment, 532)} alt="Accepted payment methods" className="h-[24px] w-auto" /></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="pb-[119px] pt-[101px]"><AppStrip /></div>
    </>
  )
}
