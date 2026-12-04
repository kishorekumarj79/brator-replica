import { useEffect, useState } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Footer, { CopyrightBar } from './components/Footer'
import Icon from './components/Icon'
import CartNotification from './components/CartNotification'
import Password, { isUnlocked } from './pages/Password'
import Home from './pages/Home'
import Collection from './pages/Collection'
import CollectionsList from './pages/CollectionsList'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Wishlist from './pages/Wishlist'
import Search from './pages/Search'
import About from './pages/About'
import Categories from './pages/Categories'
import Gallery from './pages/Gallery'
import Contact from './pages/Contact'
import BasicPage from './pages/BasicPage'
import CustomPage from './pages/CustomPage'
import Blog from './pages/Blog'
import Article from './pages/Article'
import { Login, Register, AccountDashboard } from './pages/Account'
import NotFound from './pages/NotFound'
import Checkout from './pages/Checkout'
import { useAuth } from './context/AuthContext'
import AdminProtectedRoute from './components/admin/AdminProtectedRoute'
import AdminLayout from './components/admin/AdminLayout'
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminCategories from './pages/admin/AdminCategories'
import AdminProducts from './pages/admin/AdminProducts'
import AdminOrders from './pages/admin/AdminOrders'
import AdminCustomers from './pages/admin/AdminCustomers'

function BackToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(window.scrollY > 400)
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"
      className={`fixed right-[35px] z-40 h-[50px] w-[50px] rounded-[3px] border-0 bg-primary px-[6px] py-px text-center transition-all duration-300 ${show ? 'visible bottom-[85px] opacity-100' : 'invisible bottom-0 opacity-0'}`}>
      <Icon name="chevronDown" className="relative top-[3px] mx-auto block rotate-180 text-[24px] text-white" />
      <span className="relative -top-[7px] mx-auto block font-sans text-[11px] uppercase leading-[32px] text-softer">top</span>
    </button>
  )
}

function Shell({ children, footer = true }) {
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      {footer ? <Footer /> : <CopyrightBar />}
      <BackToTop />
      <CartNotification />
    </>
  )
}

function CustomerProtected({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) {
    return <div className="py-24 text-center text-[15px] text-muted">Loading account...</div>
  }
  if (!isAuthenticated) {
    return <Navigate to="/account/login?redirect=/account" replace />
  }
  return children
}

export default function App() {
  const { pathname, search } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname, search])

  // Admin routes are always accessible directly (bypassing storefront preview password gate)
  if (pathname.startsWith('/admin')) {
    return (
      <Routes>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route element={<AdminProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/categories" element={<AdminCategories />} />
            <Route path="/admin/products" element={<AdminProducts />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
            <Route path="/admin/customers" element={<AdminCustomers />} />
          </Route>
        </Route>
        <Route path="/admin/*" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    )
  }

  if (pathname === '/password') return isUnlocked() ? <Navigate to="/" replace /> : <Password />
  if (!isUnlocked()) return <Navigate to="/password" replace />

  return (
    <Routes>
      <Route path="/" element={<Shell><Home /></Shell>} />
      <Route path="/collections" element={<Shell><CollectionsList /></Shell>} />
      <Route path="/collections/:handle" element={<Shell><Collection /></Shell>} />
      <Route path="/products/:handle" element={<Shell><Product /></Shell>} />
      <Route path="/cart" element={<Shell><Cart /></Shell>} />
      <Route path="/wishlist" element={<Shell><Wishlist /></Shell>} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/search" element={<Shell><Search /></Shell>} />
      <Route path="/pages/about-us" element={<Shell><About /></Shell>} />
      <Route path="/pages/categories" element={<Shell><Categories /></Shell>} />
      <Route path="/pages/gallery" element={<Shell><Gallery /></Shell>} />
      <Route path="/pages/contact" element={<Shell><Contact title="Contact" /></Shell>} />
      <Route path="/pages/order-status" element={<Shell><Contact title="Order Status" /></Shell>} />
      <Route path="/pages/test-page-of-coentent" element={<Shell><BasicPage /></Shell>} />
      <Route path="/pages/custom-page" element={<Shell><CustomPage /></Shell>} />
      <Route path="/blogs/news" element={<Shell><Blog /></Shell>} />
      <Route path="/blogs/news/tagged/:tag" element={<Shell><Blog /></Shell>} />
      <Route path="/blogs/news/:handle" element={<Shell><Article /></Shell>} />
      <Route path="/account/login" element={<Shell><Login /></Shell>} />
      <Route path="/account/register" element={<Shell><Register /></Shell>} />
      <Route path="/account" element={<Shell><CustomerProtected><AccountDashboard /></CustomerProtected></Shell>} />
      <Route path="*" element={<Shell footer={false}><NotFound /></Shell>} />
    </Routes>
  )
}
