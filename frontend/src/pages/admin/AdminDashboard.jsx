import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../api/client'
import { useStore } from '../../context/StoreContext'
import CategoryModal from '../../components/admin/CategoryModal'
import ProductModal from '../../components/admin/ProductModal'
import { cdn, money } from '../../lib'

export default function AdminDashboard() {
  const { refreshCatalog } = useStore()
  const [data, setData] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [catModalOpen, setCatModalOpen] = useState(false)
  const [prodModalOpen, setProdModalOpen] = useState(false)

  const loadDashboard = useCallback(async () => {
    try {
      setError('')
      const [statsRes, catsRes] = await Promise.all([
        adminApi.get('/admin/dashboard/stats'),
        adminApi.get('/categories', { params: { all: 'true' } }),
      ])
      setData(statsRes.data)
      setCategories(catsRes.data.categories || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard statistics.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const handleSaved = () => {
    loadDashboard()
    refreshCatalog()
  }

  if (loading) {
    return <div className="py-16 text-center text-[15px] text-[#666666]">Loading dashboard analytics...</div>
  }

  if (error) {
    return (
      <div className="rounded-[8px] border border-[#f73312]/30 bg-[#fff5f3] p-6 text-[14px] text-[#f73312]">
        {error}
      </div>
    )
  }

  const stats = data?.stats || {}
  const sales = data?.salesOverview || {}
  const recentProducts = data?.recentProducts || []
  const recentOrders = data?.recentOrders || []
  const dailySales = sales.dailySales || []
  const maxDaily = Math.max(1, ...dailySales.map((d) => d.revenue || 0))

  const statCards = [
    { label: 'Total Products', value: stats.totalProducts ?? 0, accent: 'bg-[#1e1e1f]', to: '/admin/products' },
    { label: 'Total Categories', value: stats.totalCategories ?? 0, accent: 'bg-[#262627]', to: '/admin/categories' },
    { label: 'Total Orders', value: stats.totalOrders ?? 0, accent: 'bg-[#f73312]', to: '/admin/orders' },
    { label: 'Total Customers', value: stats.totalCustomers ?? 0, accent: 'bg-[#1e1e1f]', to: '/admin/customers' },
    { label: 'Active Products', value: stats.activeProducts ?? 0, accent: 'bg-[#2e7d32]', to: '/admin/products?status=active' },
    { label: 'Out-of-Stock Products', value: stats.outOfStockProducts ?? 0, accent: 'bg-[#d32f2f]', to: '/admin/products?availability=out-of-stock' },
  ]

  return (
    <div className="space-y-8">
      {/* Header + Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-black">Dashboard Overview</h1>
          <p className="m-0 text-[14px] text-[#666666]">Real-time store metrics from MongoDB</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setCatModalOpen(true)}
            className="rounded-[5px] border border-[#1e1e1f] bg-white px-4 py-2.5 text-[13px] font-bold text-[#1e1e1f] transition-colors hover:bg-[#1e1e1f] hover:text-white"
          >
            + Quick Add Category
          </button>
          <button
            type="button"
            onClick={() => setProdModalOpen(true)}
            className="rounded-[5px] bg-[#f73312] px-4 py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-black"
          >
            + Quick Add Product
          </button>
        </div>
      </div>

      {/* 6 Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {statCards.map((c) => (
          <Link
            key={c.label}
            to={c.to}
            className="group block rounded-[8px] border border-[#e5e5e5] bg-white p-5 transition-shadow hover:shadow-md"
          >
            <div className={`mb-3 h-1.5 w-10 rounded-full ${c.accent}`} />
            <p className="m-0 text-[12px] font-semibold uppercase tracking-wide text-[#666666]">{c.label}</p>
            <p className="m-0 mt-1 text-[28px] font-bold leading-tight text-black">{c.value}</p>
          </Link>
        ))}
      </div>

      {/* Sales Overview */}
      <div className="rounded-[8px] border border-[#e5e5e5] bg-white p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e5e5] pb-4">
          <div>
            <h2 className="text-[18px] font-bold text-black">Sales Overview</h2>
            <p className="m-0 text-[13px] text-[#666666]">Live order totals and status breakdown</p>
          </div>
          <div className="flex flex-wrap gap-6">
            <div>
              <p className="m-0 text-[11px] font-bold uppercase text-[#666666]">Order Volume (Non-Cancelled)</p>
              <p className="m-0 text-[22px] font-bold text-black">{money(sales.totalRevenue || 0)}</p>
            </div>
            <div>
              <p className="m-0 text-[11px] font-bold uppercase text-[#666666]">Unpaid / Pending Orders</p>
              <p className="m-0 text-[22px] font-bold text-[#f73312]">{sales.unpaidOrders ?? 0}</p>
            </div>
          </div>
        </div>

        {dailySales.length === 0 ? (
          <div className="rounded-[6px] bg-[#f6f7fa] p-8 text-center text-[14px] text-[#666666]">
            No sales data available yet. Orders placed by customers will appear here.
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex h-[180px] items-end gap-3 rounded-[6px] bg-[#f6f7fa] p-4">
                {dailySales.map((d) => {
                  const pct = Math.max(8, Math.round(((d.revenue || 0) / maxDaily) * 100))
                  return (
                    <div key={d._id} className="flex flex-1 flex-col items-center gap-2">
                      <span className="text-[11px] font-bold text-black">{money(d.revenue)}</span>
                      <div className="flex w-full max-w-[44px] flex-1 items-end">
                        <div className="w-full rounded-t bg-[#1e1e1f] transition-all hover:bg-[#f73312]" style={{ height: `${pct}%` }} title={`${d._id}: ${d.orders} order(s)`} />
                      </div>
                      <span className="text-[11px] text-[#666666]">{d._id.slice(5)}</span>
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="space-y-2 lg:col-span-4">
              <h3 className="text-[14px] font-bold text-black">Orders by Status</h3>
              {(sales.statusBreakdown || []).map((st) => (
                <div key={st._id} className="flex items-center justify-between rounded bg-[#f6f7fa] px-3 py-2 text-[13px]">
                  <span className="font-semibold capitalize text-black">{st._id}</span>
                  <span className="text-[#666666]">{st.count} ({money(st.amount)})</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recently Added Products & Recent Orders */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[8px] border border-[#e5e5e5] bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[18px] font-bold text-black">Recently Added Products</h2>
            <Link to="/admin/products" className="text-[13px] font-semibold text-[#f73312] hover:underline">View All</Link>
          </div>
          {recentProducts.length === 0 ? (
            <p className="py-6 text-center text-[14px] text-[#666666]">No products found. Add your first product!</p>
          ) : (
            <div className="divide-y divide-[#e5e5e5]">
              {recentProducts.map((p) => (
                <div key={p._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <img src={cdn(p.images?.[0] || 'files/logo.png', 100)} alt={p.name} className="h-11 w-11 shrink-0 rounded border border-[#e5e5e5] object-contain" />
                    <div className="min-w-0">
                      <p className="m-0 truncate text-[14px] font-semibold text-black">{p.name}</p>
                      <p className="m-0 text-[12px] text-[#666666]">{p.type || 'Uncategorized'} · Stock: {p.stockQuantity}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="m-0 text-[14px] font-bold text-black">{money(p.sellingPrice)}</p>
                    <span className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase ${p.status === 'active' ? 'bg-[#eef7ee] text-[#1b5e20]' : 'bg-[#f2f2f7] text-[#666666]'}`}>
                      {p.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[8px] border border-[#e5e5e5] bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[18px] font-bold text-black">Recent Orders</h2>
            <Link to="/admin/orders" className="text-[13px] font-semibold text-[#f73312] hover:underline">View All</Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="py-6 text-center text-[14px] text-[#666666]">No customer orders yet.</p>
          ) : (
            <div className="divide-y divide-[#e5e5e5]">
              {recentOrders.map((o) => (
                <div key={o._id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="m-0 text-[14px] font-bold text-black">{o.orderNumber}</p>
                    <p className="m-0 text-[12px] text-[#666666]">
                      {o.customerInfo?.firstName} {o.customerInfo?.lastName} ({o.customerInfo?.email})
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="m-0 text-[14px] font-bold text-black">{money(o.totalAmount)}</p>
                    <span className="inline-block rounded bg-[#f6f7fa] px-2 py-0.5 text-[11px] font-bold uppercase text-[#262627]">
                      {o.orderStatus} · {o.paymentStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <CategoryModal open={catModalOpen} onClose={() => setCatModalOpen(false)} onSaved={handleSaved} />
      <ProductModal open={prodModalOpen} categories={categories} onClose={() => setProdModalOpen(false)} onSaved={handleSaved} />
    </div>
  )
}
