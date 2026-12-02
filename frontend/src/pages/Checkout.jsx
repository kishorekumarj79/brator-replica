import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { api } from '../api/client'
import { cdn, money } from '../lib'

const inputCls =
  'h-[48px] w-full rounded-[4px] border border-input bg-white px-4 text-[14px] text-black outline-none focus:border-primary'

export default function Checkout() {
  const { lines, subtotal, refreshCart } = useCart()
  const { isAuthenticated, customer } = useAuth()
  const { refreshCatalog } = useStore()

  const [customerInfo, setCustomerInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  })
  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
  })
  const [orderNote, setOrderNote] = useState(() => {
    try { return sessionStorage.getItem('brator_order_note') || '' } catch { return '' }
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [placedOrder, setPlacedOrder] = useState(null)

  useEffect(() => {
    if (customer) {
      setCustomerInfo((prev) => ({
        firstName: prev.firstName || customer.firstName || '',
        lastName: prev.lastName || customer.lastName || '',
        email: prev.email || customer.email || '',
        phone: prev.phone || customer.phone || '',
      }))
      if (customer.defaultAddress) {
        setShippingAddress((prev) => ({
          street: prev.street || customer.defaultAddress.street || '',
          city: prev.city || customer.defaultAddress.city || '',
          state: prev.state || customer.defaultAddress.state || '',
          postalCode: prev.postalCode || customer.defaultAddress.postalCode || '',
          country: prev.country || customer.defaultAddress.country || 'United States',
        }))
      }
    }
  }, [customer])

  const handlePlaceOrder = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const { data } = await api.post('/orders', {
        customerInfo,
        shippingAddress,
        orderNote,
      })
      setPlacedOrder(data.order)
      try { sessionStorage.removeItem('brator_order_note') } catch { /* ignore */ }
      await Promise.all([refreshCart(), refreshCatalog()])
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place your order. Please verify your details and stock.')
    } finally {
      setSubmitting(false)
    }
  }

  if (placedOrder) {
    return (
      <div className="min-h-screen bg-white px-3 py-[60px]">
        <div className="mx-auto max-w-[680px] rounded-[8px] border border-line bg-soft p-8">
          <div className="mb-4 flex items-center justify-between">
            <Link to="/" className="hk text-[24px] font-bold text-black">Brator parts</Link>
            <span className="rounded-[3px] bg-black px-3 py-1 text-[12px] font-bold uppercase text-white">
              Order Recorded
            </span>
          </div>
          <h1 className="mb-2 text-[28px] font-bold text-black">Thank you for your order!</h1>
          <p className="mb-4 text-[15px] text-body">
            Order Number: <strong className="text-black">{placedOrder.orderNumber}</strong>
          </p>
          <div className="mb-6 rounded-[4px] border border-[#f5c6cb] bg-[#fff5f3] p-4 text-[14px] text-black">
            <strong>Payment Status: Unpaid / Pending Payment</strong> — No payment gateway is currently configured. Your order has been saved and is awaiting payment processing.
          </div>

          <div className="mb-6 rounded-[4px] bg-white p-5">
            <h2 className="mb-3 text-[16px] font-semibold text-black">Order Items</h2>
            {placedOrder.items?.map((item) => (
              <div key={item._id} className="flex items-center justify-between border-b border-line py-3 last:border-b-0">
                <div className="flex items-center gap-3">
                  {item.productImage && <img src={cdn(item.productImage, 120)} alt={item.productName} className="h-12 w-12 rounded border border-line object-contain" />}
                  <div>
                    <p className="m-0 text-[14px] font-medium text-black">{item.productName}</p>
                    <p className="m-0 text-[12px] text-muted">Qty: {item.quantity} × {money(item.unitPrice)}</p>
                  </div>
                </div>
                <span className="text-[14px] font-semibold text-black">{money(item.lineTotal)}</span>
              </div>
            ))}
            <div className="mt-4 flex justify-between border-t border-line pt-3 text-[18px] font-bold text-black">
              <span>Total</span>
              <span>{money(placedOrder.totalAmount, true)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to="/account" className="btn-fill hk">View Order History</Link>
            <Link to="/collections/all" className="btn-fill-dark hk">Continue Shopping</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white px-3 py-[60px]">
      <div className="mx-auto max-w-[1040px]">
        <div className="mb-8 flex items-center justify-between border-b border-line pb-5">
          <Link to="/" className="hk text-[26px] font-bold text-black">Brator parts</Link>
          <Link to="/cart" className="text-[14px] font-semibold text-body hover:text-primary">← Return to cart</Link>
        </div>

        <h1 className="mb-6 text-[32px] font-bold text-black">Checkout</h1>

        {!isAuthenticated ? (
          <div className="rounded-[8px] border border-line bg-soft p-8 text-center">
            <h2 className="mb-2 text-[22px] font-semibold text-black">Sign in to complete your order</h2>
            <p className="mb-6 text-[15px] text-body">
              Please sign in or create a customer account so your cart, shipping details, and order history are securely saved.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/account/login?redirect=/checkout" className="btn-fill hk">Sign In</Link>
              <Link to="/account/register?redirect=/checkout" className="btn-fill-dark hk">Create Account</Link>
            </div>
          </div>
        ) : lines.length === 0 ? (
          <div className="rounded-[8px] border border-line bg-soft p-8 text-center">
            <p className="mb-4 text-[16px] text-body">Your cart is currently empty.</p>
            <Link to="/collections/all" className="btn-fill hk">Browse Auto Parts</Link>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-12">
            <form onSubmit={handlePlaceOrder} className="space-y-6 lg:col-span-7">
              {error && (
                <div role="alert" className="rounded-[4px] border border-primary bg-[#fff5f3] p-4 text-[14px] font-medium text-primary">
                  {error}
                </div>
              )}

              <div className="rounded-[6px] border border-line p-6">
                <h2 className="mb-4 text-[18px] font-semibold text-black">Customer Information</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[13px] font-semibold text-black">First Name *</label>
                    <input type="text" required value={customerInfo.firstName} onChange={(e) => setCustomerInfo({ ...customerInfo, firstName: e.target.value })} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block text-[13px] font-semibold text-black">Last Name *</label>
                    <input type="text" required value={customerInfo.lastName} onChange={(e) => setCustomerInfo({ ...customerInfo, lastName: e.target.value })} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block text-[13px] font-semibold text-black">Email *</label>
                    <input type="email" required value={customerInfo.email} onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })} className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block text-[13px] font-semibold text-black">Phone *</label>
                    <input type="tel" required value={customerInfo.phone} onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })} placeholder="+1 (555) 000-0000" className={inputCls} />
                  </div>
                </div>
              </div>

              <div className="rounded-[6px] border border-line p-6">
                <h2 className="mb-4 text-[18px] font-semibold text-black">Shipping Address</h2>
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-[13px] font-semibold text-black">Street Address *</label>
                    <input type="text" required value={shippingAddress.street} onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })} className={inputCls} />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[13px] font-semibold text-black">City *</label>
                      <input type="text" required value={shippingAddress.city} onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })} className={inputCls} />
                    </div>
                    <div>
                      <label className="mb-1 block text-[13px] font-semibold text-black">State / Province *</label>
                      <input type="text" required value={shippingAddress.state} onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })} className={inputCls} />
                    </div>
                    <div>
                      <label className="mb-1 block text-[13px] font-semibold text-black">Postal / ZIP Code *</label>
                      <input type="text" required value={shippingAddress.postalCode} onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })} className={inputCls} />
                    </div>
                    <div>
                      <label className="mb-1 block text-[13px] font-semibold text-black">Country *</label>
                      <input type="text" required value={shippingAddress.country} onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })} className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-[13px] font-semibold text-black">Order Note (Optional)</label>
                    <textarea value={orderNote} onChange={(e) => setOrderNote(e.target.value)} rows={3} className="w-full rounded-[4px] border border-input bg-white p-3 text-[14px] text-black outline-none focus:border-primary" />
                  </div>
                </div>
              </div>

              <div className="rounded-[6px] border border-[#e5e5e5] bg-soft p-5">
                <h2 className="mb-2 text-[16px] font-semibold text-black">Payment Notice</h2>
                <p className="m-0 text-[13px] leading-[22px] text-body">
                  Online payment gateway is not configured in this environment. Orders placed here are saved with payment status <strong>Unpaid / Pending Payment</strong> until payment is collected separately.
                </p>
              </div>

              <button type="submit" disabled={submitting} className="btn-fill w-full">
                {submitting ? 'Placing Order...' : `Place Order (${money(subtotal, true)})`}
              </button>
            </form>

            <div className="lg:col-span-5">
              <div className="rounded-[6px] bg-soft p-6">
                <h2 className="mb-4 border-b border-line pb-3 text-[20px] font-semibold text-black">Order Summary</h2>
                <div className="max-h-[360px] space-y-3 overflow-y-auto pr-1">
                  {lines.map((l) => (
                    <div key={l.variantId} className="flex items-center gap-[15px] border-b border-line pb-3">
                      <img src={cdn(l.product.images[0], 128)} alt={l.product.title} className="h-16 w-16 rounded-[5px] border border-line bg-white object-contain" />
                      <div className="flex-1">
                        <p className="m-0 text-[14px] font-medium leading-[20px] text-black">{l.product.title}</p>
                        <p className="m-0 text-[12px] text-muted">Qty: {l.qty} × {money(l.variant.price)}</p>
                      </div>
                      <span className="text-[14px] font-semibold text-black">{money(l.variant.price * l.qty)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-5 space-y-2 border-t border-line pt-4 text-[14px]">
                  <div className="flex justify-between text-body"><span>Subtotal</span><span>{money(subtotal)}</span></div>
                  <div className="flex justify-between text-body"><span>Shipping</span><span>$0.00</span></div>
                  <div className="flex justify-between border-t border-line pt-3 text-[18px] font-bold text-black">
                    <span>Total</span><span>{money(subtotal, true)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
