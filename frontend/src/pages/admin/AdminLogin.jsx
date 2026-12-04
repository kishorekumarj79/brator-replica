import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAdminAuth } from '../../context/AdminAuthContext'
import site from '../../data/site.json'
import { USE_MOCK, DEMO_ADMIN } from '../../api/mock'
import { cdn } from '../../lib'

export default function AdminLogin() {
  const { isAdminAuthenticated, login } = useAdminAuth()
  const nav = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAdminAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Please enter your admin email and password.')
      return
    }
    setSubmitting(true)
    try {
      await login(email.trim(), password, rememberMe)
      nav('/admin/dashboard', { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please check your credentials.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-white px-4 py-8 text-[#1e1e1f]">
      <div className="mx-auto flex w-full max-w-[1140px] items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img src={cdn(site.assets.logo, 340)} alt="Brator parts" className="h-[32px] w-auto" />
        </Link>
        <Link to="/" className="text-[13px] font-semibold text-[#666666] hover:text-black">
          ← Back to Storefront
        </Link>
      </div>

      <div className="mx-auto my-8 w-full max-w-[440px]">
        <div className="overflow-hidden rounded-[10px] border border-[#e5e5e5] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.08)]">
          {/* Dark charcoal automotive header strip */}
          <div className="bg-[#1e1e1f] px-8 py-7 text-white">
            <div className="mb-2 inline-block rounded bg-[#f73312] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
              Brator Admin Portal
            </div>
            <h1 className="text-[26px] font-bold tracking-tight text-white">Administrator Sign In</h1>
            <p className="m-0 mt-1 text-[13px] leading-[20px] text-[#b8b8c2]">
              Authorized personnel only. Manage inventory, categories, orders, and customers.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-8">
            {USE_MOCK && (
              <p className="rounded-md bg-[#f6f7fa] px-4 py-3 text-[13px] leading-5 text-[#262627]">
                Demo login: <b>{DEMO_ADMIN.email}</b> / <b>{DEMO_ADMIN.password}</b>
              </p>
            )}
            {error && (
              <div role="alert" className="rounded-[5px] border border-[#f73312]/40 bg-[#fff5f3] px-4 py-3 text-[13px] font-semibold text-[#f73312]">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-[13px] font-bold uppercase tracking-wide text-[#262627]">
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={DEMO_ADMIN.email}
                className="h-[48px] w-full rounded-[5px] border border-[#cccccc] bg-white px-4 text-[14px] text-black outline-none transition-colors focus:border-black"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-[13px] font-bold uppercase tracking-wide text-[#262627]">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-[48px] w-full rounded-[5px] border border-[#cccccc] bg-white pl-4 pr-16 text-[14px] text-black outline-none transition-colors focus:border-black"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] font-bold uppercase tracking-wide text-[#666666] hover:text-black"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex cursor-pointer items-center gap-2 text-[13px] font-medium text-[#262627]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 accent-[#1e1e1f]"
                />
                Remember me
              </label>
              <span className="text-[12px] text-[#999999]">Protected Access</span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-[50px] w-full items-center justify-center rounded-[5px] bg-[#1e1e1f] text-[15px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#f73312] disabled:opacity-60"
            >
              {submitting ? 'Signing In...' : 'Login to Dashboard'}
            </button>
          </form>
        </div>
      </div>

      <p className="m-0 text-center text-[12px] text-[#999999]">
        © {new Date().getFullYear()} Brator Automotive Parts — Secure Administration
      </p>
    </div>
  )
}
