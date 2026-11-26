import { Link } from 'react-router-dom'
import Icon from './Icon'
import { useCart } from '../context/CartContext'
import { cdn, money, productUrl } from '../lib'

// .brator-cart-item-list (dropdown under the header cart icon)
export default function MiniCart() {
  const { lines, count, subtotal, miniOpen, setMiniOpen } = useCart()
  const close = () => setMiniOpen(false)
  return (
    <div className={`absolute right-[-20px] top-[55px] z-[2] w-[min(475px,calc(100vw-24px))] border border-line bg-white px-[25px] py-[35px] transition-all duration-300 ${miniOpen ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-[50px] opacity-0'}`}>
      <div className="relative mb-[35px] flex items-center justify-between after:absolute after:right-0 after:top-[-46px] after:h-5 after:w-5 after:rotate-45 after:border after:border-b-0 after:border-r-0 after:border-line after:bg-white">
        <h2 className="text-[20px] font-semibold leading-[32px] text-black">Cart <span className="font-normal text-muted">({count} items)</span></h2>
        <button onClick={close} aria-label="Close cart" className="border-0 bg-transparent p-0 text-black"><Icon name="close" className="text-[25px]" /></button>
      </div>
      <div className="my-[10px] h-[300px] overflow-auto pr-[10px]">
        {lines.map((l) => (
          <div key={l.variantId} className="mb-[15px] flex items-start justify-start border-b border-line pb-[15px]">
            <div className="flex h-[100px] w-full max-w-[100px] items-center"><Link to={productUrl(l.product)} onClick={close} className="grid"><img src={cdn(l.product.images[0], 200)} alt={l.product.title} className="grid" /></Link></div>
            <div className="w-full pl-[15px]">
              <div className="flex items-start justify-between">
                <Link to={productUrl(l.product)} onClick={close}><h2 className="text-[14px] font-medium leading-[20px] text-black">{l.product.title}</h2></Link>
                <div className="flex h-[17px] shrink-0 items-center justify-start gap-[5px] text-black">
                  <h4 className="text-[15px] font-medium leading-[15px] text-black">{l.qty}</h4>
                  <h5 className="text-[15px] font-medium leading-[15px] text-muted">x</h5>
                  <h6 className="text-[15px] font-medium leading-[15px]"><span className="text-one">{money(l.variant.price)}</span>
                    {l.variant.compare_at_price > l.variant.price && <span className="ml-[5px] text-muted line-through">{money(l.variant.compare_at_price)}</span>}</h6>
                </div>
              </div>
              <div className="mt-[30px] flex items-center justify-between">
                <p className="m-0 text-[12px] text-muted">{l.product.type}</p>
                <div className="flex items-start justify-end">
                  <Link to={productUrl(l.product)} onClick={close} aria-label="Edit" className="hk block h-[15px] w-5 text-muted hover:text-[#0066ff]">
                    <svg viewBox="0 0 16 16" className="grid h-[17px] w-[17px] fill-current" aria-hidden="true"><path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z" /><path fillRule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5v11z" /></svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div>
        <div className="flex items-center justify-between">
          <span className="text-[20px] font-semibold capitalize text-black">total</span>
          <span className="text-[20px] font-semibold text-black">{money(subtotal)}</span>
        </div>
        <div className="mt-[35px] flex justify-between gap-[10px]">
          <Link to="/cart" onClick={close} className="btn-fill-dark hk block min-w-0 shrink basis-[213px] px-[10px] text-center font-sans leading-[16px]">View Cart</Link>
          <Link to="/checkout" onClick={close} className="btn-fill hk block min-w-0 shrink basis-[201px] px-[10px] text-center leading-[16px]">Check out</Link>
        </div>
      </div>
    </div>
  )
}
