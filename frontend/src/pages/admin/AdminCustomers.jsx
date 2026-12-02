import { useCallback, useEffect, useState } from 'react'
import { adminApi } from '../../api/client'
import { money } from '../../lib'

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [detail, setDetail] = useState(null)

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true)
      const { data } = await adminApi.get('/admin/customers', {
        params: { search: search.trim() || undefined },
      })
      setCustomers(data.customers || [])
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load customers.')
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    fetchCustomers()
  }, [fetchCustomers])

  const openCustomerDetail = async (id) => {
    try {
      const { data } = await adminApi.get(`/admin/customers/${id}`)
      setDetail(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load customer details.')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[26px] font-bold text-black">Customers</h1>
        <p className="m-0 text-[14px] text-[#666666]">View registered customer accounts and their order history.</p>
      </div>

      <div className="flex items-center gap-3 rounded-[8px] border border-[#e5e5e5] bg-white p-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customers by name, email, or phone..."
          className="h-[42px] flex-1 rounded-[4px] border border-[#cccccc] px-3 text-[14px] outline-none focus:border-[#f73312]"
        />
        <span className="text-[13px] font-semibold text-[#666666]">{customers.length} customer(s)</span>
      </div>

      {error && <div className="rounded bg-[#fff5f3] p-4 text-[14px] text-[#f73312]">{error}</div>}

      <div className="overflow-x-auto rounded-[8px] border border-[#e5e5e5] bg-white">
        <table className="w-full min-w-[760px] text-left text-[14px]">
          <thead className="border-b border-[#e5e5e5] bg-[#f6f7fa] text-[12px] font-bold uppercase text-[#666666]">
            <tr>
              <th className="px-5 py-3.5">Customer</th>
              <th className="px-5 py-3.5">Phone</th>
              <th className="px-5 py-3.5">Orders</th>
              <th className="px-5 py-3.5">Total Spent</th>
              <th className="px-5 py-3.5">Joined</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5e5e5]">
            {loading ? (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-[#666666]">Loading customers...</td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-[#666666]">No registered customers yet.</td></tr>
            ) : (
              customers.map((c) => (
                <tr key={c._id} className="hover:bg-[#fafafa]">
                  <td className="px-5 py-4">
                    <div className="font-bold text-black">{`${c.firstName || ''} ${c.lastName || ''}`.trim() || 'Customer'}</div>
                    <div className="text-[12px] text-[#666666]">{c.email}</div>
                  </td>
                  <td className="px-5 py-4 text-[13px] text-[#666666]">{c.phone || '—'}</td>
                  <td className="px-5 py-4 font-semibold text-black">{c.orderCount ?? 0}</td>
                  <td className="px-5 py-4 font-bold text-black">{money(c.totalSpent ?? 0)}</td>
                  <td className="px-5 py-4 text-[12px] text-[#666666]">{new Date(c.createdAt).toLocaleDateString()}</td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => openCustomerDetail(c._id)}
                      className="rounded border border-[#262627] px-3 py-1.5 text-[12px] font-semibold text-black hover:bg-[#262627] hover:text-white"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-[640px] overflow-y-auto rounded-[8px] bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#e5e5e5] pb-3">
              <div>
                <h3 className="text-[20px] font-bold text-black">
                  {`${detail.customer.firstName || ''} ${detail.customer.lastName || ''}`.trim() || detail.customer.email}
                </h3>
                <p className="m-0 text-[13px] text-[#666666]">{detail.customer.email} · {detail.customer.phone || 'No phone'}</p>
              </div>
              <button type="button" onClick={() => setDetail(null)} className="text-[22px] text-[#666666] hover:text-black">×</button>
            </div>

            <div className="mb-5 rounded bg-[#f6f7fa] p-4 text-[13px]">
              <h4 className="mb-1 text-[12px] font-bold uppercase text-[#666666]">Default Address</h4>
              {detail.customer.defaultAddress?.street ? (
                <p className="m-0 text-black">
                  {detail.customer.defaultAddress.street}, {detail.customer.defaultAddress.city}, {detail.customer.defaultAddress.state} {detail.customer.defaultAddress.postalCode}, {detail.customer.defaultAddress.country}
                </p>
              ) : (
                <p className="m-0 text-[#666666]">No saved shipping address.</p>
              )}
            </div>

            <h4 className="mb-3 text-[15px] font-bold text-black">Order History ({detail.orders?.length || 0})</h4>
            {!detail.orders?.length ? (
              <p className="rounded bg-[#f6f7fa] p-4 text-center text-[13px] text-[#666666]">No orders placed by this customer.</p>
            ) : (
              <div className="space-y-3">
                {detail.orders.map((o) => (
                  <div key={o._id} className="rounded border border-[#e5e5e5] p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-black">{o.orderNumber}</span>
                      <span className="font-bold text-black">{money(o.totalAmount)}</span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[12px] text-[#666666]">
                      <span>{new Date(o.createdAt).toLocaleString()}</span>
                      <span className="uppercase">{o.orderStatus} · {o.paymentStatus}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
