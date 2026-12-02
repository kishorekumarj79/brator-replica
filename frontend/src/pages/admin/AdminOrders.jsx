import { useCallback, useEffect, useState } from 'react'
import { adminApi } from '../../api/client'
import { cdn, money } from '../../lib'

const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
const PAYMENT_STATUSES = ['unpaid', 'pending_payment', 'paid', 'failed', 'refunded']

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [updating, setUpdating] = useState(false)

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true)
      const { data } = await adminApi.get('/admin/orders', {
        params: {
          search: search.trim() || undefined,
          status: statusFilter || undefined,
        },
      })
      setOrders(data.orders || [])
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load orders.')
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  const updateStatus = async (orderId, payload) => {
    setUpdating(true)
    try {
      const { data } = await adminApi.put(`/admin/orders/${orderId}/status`, payload)
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)))
      if (selected?._id === orderId) setSelected(data.order)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update order status.')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[26px] font-bold text-black">Orders</h1>
        <p className="m-0 text-[14px] text-[#666666]">Review customer orders, shipping details, payment state, and fulfillment status.</p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-[8px] border border-[#e5e5e5] bg-white p-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order number, customer name, or email..."
          className="h-[42px] flex-1 min-w-[220px] rounded-[4px] border border-[#cccccc] px-3 text-[14px] outline-none focus:border-[#f73312]"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-[42px] rounded-[4px] border border-[#cccccc] bg-white px-3 text-[14px] outline-none"
        >
          <option value="">All Order Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{s.toUpperCase()}</option>
          ))}
        </select>
      </div>

      {error && <div className="rounded bg-[#fff5f3] p-4 text-[14px] text-[#f73312]">{error}</div>}

      <div className="overflow-x-auto rounded-[8px] border border-[#e5e5e5] bg-white">
        <table className="w-full min-w-[860px] text-left text-[14px]">
          <thead className="border-b border-[#e5e5e5] bg-[#f6f7fa] text-[12px] font-bold uppercase text-[#666666]">
            <tr>
              <th className="px-5 py-3.5">Order ID</th>
              <th className="px-5 py-3.5">Customer</th>
              <th className="px-5 py-3.5">Items</th>
              <th className="px-5 py-3.5">Total</th>
              <th className="px-5 py-3.5">Payment</th>
              <th className="px-5 py-3.5">Order Status</th>
              <th className="px-5 py-3.5">Date</th>
              <th className="px-5 py-3.5 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5e5e5]">
            {loading ? (
              <tr><td colSpan={8} className="px-5 py-10 text-center text-[#666666]">Loading orders...</td></tr>
            ) : orders.length === 0 ? (
              <tr><td colSpan={8} className="px-5 py-10 text-center text-[#666666]">No orders found.</td></tr>
            ) : (
              orders.map((o) => (
                <tr key={o._id} className="hover:bg-[#fafafa]">
                  <td className="px-5 py-4 font-bold text-black">{o.orderNumber}</td>
                  <td className="px-5 py-4">
                    <div className="font-semibold text-black">{o.customerInfo?.firstName} {o.customerInfo?.lastName}</div>
                    <div className="text-[12px] text-[#666666]">{o.customerInfo?.email}</div>
                  </td>
                  <td className="px-5 py-4">{o.items?.length || 0} item(s)</td>
                  <td className="px-5 py-4 font-bold text-black">{money(o.totalAmount)}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded px-2 py-1 text-[11px] font-bold uppercase ${
                      o.paymentStatus === 'paid' ? 'bg-[#eef7ee] text-[#1b5e20]' : 'bg-[#fff5f3] text-[#f73312]'
                    }`}>
                      {o.paymentStatus}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <select
                      disabled={updating}
                      value={o.orderStatus}
                      onChange={(e) => updateStatus(o._id, { orderStatus: e.target.value })}
                      className="h-[34px] rounded border border-[#cccccc] bg-white px-2 text-[12px] font-semibold uppercase"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-4 text-[12px] text-[#666666]">{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(o)}
                      className="rounded border border-[#262627] px-3 py-1.5 text-[12px] font-semibold text-black hover:bg-[#262627] hover:text-white"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-[680px] overflow-y-auto rounded-[8px] bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#e5e5e5] pb-3">
              <div>
                <h3 className="text-[20px] font-bold text-black">Order {selected.orderNumber}</h3>
                <p className="m-0 text-[12px] text-[#666666]">{new Date(selected.createdAt).toLocaleString()}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="text-[22px] text-[#666666] hover:text-black">×</button>
            </div>

            <div className="mb-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded bg-[#f6f7fa] p-4">
                <h4 className="mb-1 text-[13px] font-bold uppercase text-[#666666]">Customer</h4>
                <p className="m-0 font-semibold text-black">{selected.customerInfo?.firstName} {selected.customerInfo?.lastName}</p>
                <p className="m-0 text-[13px] text-[#666666]">{selected.customerInfo?.email}</p>
                <p className="m-0 text-[13px] text-[#666666]">{selected.customerInfo?.phone}</p>
              </div>
              <div className="rounded bg-[#f6f7fa] p-4">
                <h4 className="mb-1 text-[13px] font-bold uppercase text-[#666666]">Shipping Address</h4>
                <p className="m-0 text-[13px] text-black">{selected.shippingAddress?.street}</p>
                <p className="m-0 text-[13px] text-black">
                  {selected.shippingAddress?.city}, {selected.shippingAddress?.state} {selected.shippingAddress?.postalCode}
                </p>
                <p className="m-0 text-[13px] text-[#666666]">{selected.shippingAddress?.country}</p>
              </div>
            </div>

            <div className="mb-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[12px] font-bold uppercase text-[#666666]">Order Status</label>
                <select
                  disabled={updating}
                  value={selected.orderStatus}
                  onChange={(e) => updateStatus(selected._id, { orderStatus: e.target.value })}
                  className="h-[40px] w-full rounded border border-[#cccccc] bg-white px-3 text-[13px] font-semibold uppercase"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-bold uppercase text-[#666666]">Payment Status</label>
                <select
                  disabled={updating}
                  value={selected.paymentStatus}
                  onChange={(e) => updateStatus(selected._id, { paymentStatus: e.target.value })}
                  className="h-[40px] w-full rounded border border-[#cccccc] bg-white px-3 text-[13px] font-semibold uppercase"
                >
                  {PAYMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            {selected.orderNote && (
              <div className="mb-5 rounded border border-[#e5e5e5] p-3 text-[13px] text-black">
                <strong>Order Note:</strong> {selected.orderNote}
              </div>
            )}

            <div className="divide-y divide-[#e5e5e5] rounded border border-[#e5e5e5]">
              {(selected.items || []).map((item) => (
                <div key={item._id} className="flex items-center justify-between gap-3 p-3">
                  <div className="flex items-center gap-3">
                    {item.productImage && <img src={cdn(item.productImage, 100)} alt={item.productName} className="h-12 w-12 rounded border border-[#e5e5e5] object-contain" />}
                    <div>
                      <p className="m-0 font-semibold text-black">{item.productName}</p>
                      <p className="m-0 text-[12px] text-[#666666]">
                        {item.variantTitle !== 'Default Title' ? `${item.variantTitle} · ` : ''}
                        {item.sku ? `SKU: ${item.sku} · ` : ''}
                        Qty: {item.quantity} × {money(item.unitPrice)}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-black">{money(item.lineTotal)}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex justify-between border-t border-[#e5e5e5] pt-3 text-[18px] font-bold text-black">
              <span>Order Total</span>
              <span>{money(selected.totalAmount, true)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
