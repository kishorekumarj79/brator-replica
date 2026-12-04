import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../api/client'
import { USE_MOCK, DEMO_CUSTOMER } from '../api/mock'
import { cdn, money } from '../lib'

const input = 'block h-[63px] w-full rounded-[4px] border-[0.667px] border-input bg-white p-6 text-[15px] text-black outline-none placeholder:text-muted focus:border-primary'
const smallInput = 'block h-[46px] w-full rounded-[4px] border border-input bg-white px-4 text-[14px] text-black outline-none focus:border-primary'
const btn = 'mb-6 mt-10 inline-block h-[52px] rounded-[4px] border-2 border-primary bg-primary px-10 py-[15px] text-[16px] font-bold capitalize leading-[16px] text-white btn-anim'

function Shell({ title, children }) {
  return (
    <section className="pb-[100px] pt-[96px]">
      <div className="mx-auto max-w-[741px] px-3 text-center">
        <h1 className="relative mb-16 text-[40px] font-bold leading-[48px]">{title}</h1>
        {children}
      </div>
    </section>
  )
}

const Field = ({ label, ...p }) => (
  <div className="mb-6 last:mb-0">
    <input {...p} placeholder={label} aria-label={label} className={input} />
  </div>
)

export function Login() {
  const { login, isAuthenticated } = useAuth()
  const [params] = useSearchParams()
  const redirect = params.get('redirect') || '/account'
  const nav = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  if (isAuthenticated) return <Navigate to={redirect} replace />

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      await login(email, password)
      nav(redirect, { replace: true })
    } catch (error) {
      setErr(error.response?.data?.message || 'Invalid email or password.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell title="Login">
      {USE_MOCK && (
        <p className="mb-8 rounded-[4px] bg-soft px-4 py-3 text-[14px] leading-[22px] text-black">
          Demo login: <b>{DEMO_CUSTOMER.email}</b> / <b>{DEMO_CUSTOMER.password}</b>
        </p>
      )}
      <form onSubmit={submit}>
        <Field label="Email" type="email" name="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Password" type="password" name="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {err && <p className="mt-4 text-[14px] font-semibold text-primary">{err}</p>}
        <button type="submit" disabled={busy} className={btn}>{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
      <div className="mt-2">
        <Link to={`/account/register${redirect !== '/account' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`} className="text-[20px] leading-[32px] underline">
          Create account
        </Link>
      </div>
      <div className="mt-2">
        <Link to="/admin/login" className="text-[16px] leading-[32px] text-muted underline">Store admin? Log in here</Link>
      </div>
    </Shell>
  )
}

export function Register() {
  const { register, isAuthenticated } = useAuth()
  const [params] = useSearchParams()
  const redirect = params.get('redirect') || '/account'
  const nav = useNavigate()

  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  if (isAuthenticated) return <Navigate to={redirect} replace />

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      await register(form)
      nav(redirect, { replace: true })
    } catch (error) {
      setErr(error.response?.data?.message || 'Unable to create account.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell title="Create account">
      <form onSubmit={submit}>
        <Field label="First name" name="firstName" autoComplete="given-name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
        <Field label="Last name" name="lastName" autoComplete="family-name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
        <Field label="Email" type="email" name="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Field label="Password (min 6 characters)" type="password" name="password" required minLength={6} autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {err && <p className="mt-4 text-[14px] font-semibold text-primary">{err}</p>}
        <button type="submit" disabled={busy} className={btn}>{busy ? 'Creating...' : 'Create'}</button>
      </form>
      <div className="mt-2">
        <Link to={`/account/login${redirect !== '/account' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`} className="text-[18px] underline">Already have an account? Sign in</Link>
      </div>
    </Shell>
  )
}

export function AccountDashboard() {
  const { customer, logout, updateProfile } = useAuth()
  const [tab, setTab] = useState('orders')
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState(null)

  const [profileForm, setProfileForm] = useState({
    firstName: customer?.firstName || '',
    lastName: customer?.lastName || '',
    phone: customer?.phone || '',
    street: customer?.defaultAddress?.street || '',
    city: customer?.defaultAddress?.city || '',
    state: customer?.defaultAddress?.state || '',
    postalCode: customer?.defaultAddress?.postalCode || '',
    country: customer?.defaultAddress?.country || 'United States',
  })
  const [profileMsg, setProfileMsg] = useState('')
  const [profileErr, setProfileErr] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api
      .get('/orders/my-orders')
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setOrdersLoading(false))
  }, [])

  const saveProfile = async (e) => {
    e.preventDefault()
    setProfileMsg('')
    setProfileErr('')
    setSaving(true)
    try {
      await updateProfile({
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        phone: profileForm.phone,
        defaultAddress: {
          street: profileForm.street,
          city: profileForm.city,
          state: profileForm.state,
          postalCode: profileForm.postalCode,
          country: profileForm.country,
        },
      })
      setProfileMsg('Profile updated successfully.')
    } catch (err) {
      setProfileErr(err.response?.data?.message || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="py-[70px]">
      <div className="container-b">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
          <div>
            <h1 className="text-[36px] font-bold text-black">My Account</h1>
            <p className="m-0 text-[15px] text-body">Welcome back, {customer?.firstName || customer?.email}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/wishlist" className="btn-fill-dark hk">My Wishlist</Link>
            <button type="button" onClick={logout} className="btn-fill">Logout</button>
          </div>
        </div>

        <div className="mb-8 flex gap-3 border-b border-line pb-4">
          <button type="button" onClick={() => setTab('orders')}
            className={`rounded-[4px] px-5 py-2 text-[14px] font-bold ${tab === 'orders' ? 'bg-primary text-white' : 'bg-soft text-black'}`}>
            Order History ({orders.length})
          </button>
          <button type="button" onClick={() => setTab('profile')}
            className={`rounded-[4px] px-5 py-2 text-[14px] font-bold ${tab === 'profile' ? 'bg-primary text-white' : 'bg-soft text-black'}`}>
            Profile &amp; Address
          </button>
        </div>

        {tab === 'orders' && (
          <div>
            {ordersLoading ? (
              <p className="text-muted">Loading your orders...</p>
            ) : orders.length === 0 ? (
              <div className="rounded-[6px] bg-soft p-10 text-center">
                <h3 className="mb-2 text-[20px] font-semibold text-black">No orders yet</h3>
                <p className="mb-5 text-body">You haven't placed any orders yet.</p>
                <Link to="/collections/all" className="btn-fill hk">Start Shopping</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order._id} className="rounded-[6px] border border-line bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-3">
                      <div>
                        <p className="m-0 text-[16px] font-bold text-black">{order.orderNumber}</p>
                        <p className="m-0 text-[13px] text-muted">{new Date(order.createdAt).toLocaleString()}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-soft px-3 py-1 text-[12px] font-bold uppercase text-black">
                          Order: {order.orderStatus}
                        </span>
                        <span className="rounded bg-[#fff5f3] px-3 py-1 text-[12px] font-bold uppercase text-primary">
                          Payment: {order.paymentStatus}
                        </span>
                        <span className="ml-2 text-[16px] font-bold text-black">{money(order.totalAmount)}</span>
                        <button type="button" onClick={() => setSelectedOrder(selectedOrder?._id === order._id ? null : order)}
                          className="ml-2 rounded border border-black px-3 py-1 text-[12px] font-semibold text-black hover:bg-black hover:text-white">
                          {selectedOrder?._id === order._id ? 'Hide Details' : 'View Details'}
                        </button>
                      </div>
                    </div>

                    {selectedOrder?._id === order._id && (
                      <div className="mt-4 space-y-3 pt-2">
                        <p className="m-0 text-[13px] text-body">
                          <strong>Shipping to:</strong> {order.shippingAddress?.street}, {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.postalCode}, {order.shippingAddress?.country}
                        </p>
                        <div className="divide-y divide-line rounded bg-soft p-3">
                          {order.items?.map((item) => (
                            <div key={item._id} className="flex items-center justify-between py-2">
                              <div className="flex items-center gap-3">
                                {item.productImage && <img src={cdn(item.productImage, 100)} alt={item.productName} className="h-10 w-10 rounded bg-white object-contain" />}
                                <div>
                                  <p className="m-0 text-[14px] font-medium text-black">{item.productName}</p>
                                  <p className="m-0 text-[12px] text-muted">Qty: {item.quantity} × {money(item.unitPrice)}</p>
                                </div>
                              </div>
                              <span className="text-[14px] font-semibold text-black">{money(item.lineTotal)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'profile' && (
          <form onSubmit={saveProfile} className="max-w-[680px] rounded-[6px] border border-line bg-white p-6">
            <h2 className="mb-5 text-[20px] font-semibold text-black">Account Details</h2>
            {profileMsg && <p className="mb-4 rounded bg-[#eef7ee] p-3 text-[14px] font-medium text-[#1b5e20]">{profileMsg}</p>}
            {profileErr && <p className="mb-4 rounded bg-[#fff5f3] p-3 text-[14px] font-medium text-primary">{profileErr}</p>}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[13px] font-semibold text-black">First Name</label>
                <input type="text" value={profileForm.firstName} onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })} className={smallInput} />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-semibold text-black">Last Name</label>
                <input type="text" value={profileForm.lastName} onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })} className={smallInput} />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-semibold text-black">Email</label>
                <input type="email" disabled value={customer?.email || ''} className={`${smallInput} bg-soft text-muted`} />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-semibold text-black">Phone</label>
                <input type="tel" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} className={smallInput} />
              </div>
            </div>
            <h3 className="mb-3 mt-6 text-[16px] font-semibold text-black">Default Shipping Address</h3>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-[13px] font-semibold text-black">Street</label>
                <input type="text" value={profileForm.street} onChange={(e) => setProfileForm({ ...profileForm, street: e.target.value })} className={smallInput} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-black">City</label>
                  <input type="text" value={profileForm.city} onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })} className={smallInput} />
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-black">State</label>
                  <input type="text" value={profileForm.state} onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })} className={smallInput} />
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-black">Postal Code</label>
                  <input type="text" value={profileForm.postalCode} onChange={(e) => setProfileForm({ ...profileForm, postalCode: e.target.value })} className={smallInput} />
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-black">Country</label>
                  <input type="text" value={profileForm.country} onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })} className={smallInput} />
                </div>
              </div>
            </div>
            <button type="submit" disabled={saving} className="btn-fill mt-6">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
