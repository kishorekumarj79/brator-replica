import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAdminAuth } from '../../context/AdminAuthContext'
import site from '../../data/site.json'
import { cdn } from '../../lib'

const NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: 'M3 3h7v7H3V3zm11 0h7v7h-7V3zM3 14h7v7H3v-7zm11 0h7v7h-7v-7z' },
  { to: '/admin/categories', label: 'Categories', icon: 'M4 6h16M4 12h16M4 18h10' },
  { to: '/admin/products', label: 'Products', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
  { to: '/admin/orders', label: 'Orders', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
  { to: '/admin/customers', label: 'Customers', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
]

export default function AdminLayout() {
  const { admin, logout } = useAdminAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const nav = useNavigate()

  const handleLogout = () => {
    logout()
    nav('/admin/login', { replace: true })
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#1e1e1f] text-white">
      <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-6">
        <Link to="/admin/dashboard" className="flex items-center gap-2">
          <img src={cdn(site.assets.logoWhite, 300)} alt="Brator Admin" className="h-[28px] w-auto" />
        </Link>
        <span className="rounded bg-[#f73312] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
          Admin
        </span>
      </div>

      <nav className="flex-1 space-y-1.5 px-4 py-6">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-[6px] px-4 py-3 text-[14px] font-semibold transition-colors ${
                isActive
                  ? 'bg-[#f73312] text-white shadow-sm'
                  : 'text-[#c9c9cf] hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 shrink-0">
              <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
            </svg>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <Link
          to="/"
          className="mb-2 flex w-full items-center justify-center gap-2 rounded-[6px] border border-white/15 px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-white/10"
        >
          View Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-[6px] bg-black px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#f73312]"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Logout
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-[#f6f7fa] text-[#1e1e1f]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[260px] shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-[260px]">{sidebarContent}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="flex h-[72px] items-center justify-between border-b border-[#e5e5e5] bg-white px-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="rounded border border-[#e5e5e5] p-2 text-black lg:hidden"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h2 className="text-[16px] font-bold tracking-tight text-black">Brator E-Commerce Control Center</h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="m-0 text-[13px] font-bold leading-tight text-black">{admin?.name || 'Admin'}</p>
              <p className="m-0 text-[12px] leading-tight text-[#666666]">{admin?.email}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#262627] text-[13px] font-bold uppercase text-white">
              {(admin?.name || 'A')[0]}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
