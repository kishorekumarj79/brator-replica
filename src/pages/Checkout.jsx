import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { cdn, money } from '../lib'

// On the original every "Check out" button leaves the theme for Shopify's hosted checkout.
// This replica has no Shopify backend, so it ends here with an order summary instead.
export default function Checkout() {
  const { lines, subtotal } = useCart()
  return (
    <div className="min-h-screen bg-white px-3 py-[60px]">
      <div className="mx-auto max-w-[560px]">
        <Link to="/" className="hk text-[26px] font-bold text-black">Brator parts</Link>
        <h1 className="mb-[10px] mt-10 text-[24px] font-semibold leading-[28.8px]">Checkout</h1>
        <p className="mb-[30px]">Checkout is not part of this replica: it has no Shopify backend, so no order is placed.</p>
        {lines.map((l) => (
          <div key={l.variantId} className="flex items-center gap-[15px] border-b-[0.667px] border-line py-[15px]">
            <img src={cdn(l.product.images[0], 128)} alt={l.product.title} className="h-16 w-16 rounded-[5px] border border-line object-contain" />
            <p className="m-0 flex-1 text-[14px] leading-[20px] text-black">{l.product.title} <span className="text-muted">× {l.qty}</span></p>
            <span className="text-[14px] text-black">{money(l.variant.price * l.qty)}</span>
          </div>
        ))}
        <div className="mt-5 flex justify-between text-[18px] font-semibold text-black"><span>Subtotal</span><span>{money(subtotal, true)}</span></div>
        <Link to="/cart" className="btn-fill hk mt-[30px] inline-block">Return to cart</Link>
      </div>
    </div>
  )
}
