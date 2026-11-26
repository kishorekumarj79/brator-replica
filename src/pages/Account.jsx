import { useState } from 'react'
import { Link } from 'react-router-dom'

// /account/login and /account/register. On the original these render with browser-default form
// controls (the theme's customer CSS is missing); here the fields and buttons use the theme's styles.
const input = 'block h-[63px] w-full rounded-[4px] border-[0.667px] border-input bg-white p-6 text-[15px] text-black outline-none placeholder:text-muted focus:border-primary'
const btn = 'mb-6 mt-16 inline-block h-[52px] rounded-[4px] border-2 border-primary bg-primary px-10 py-[15px] text-[16px] font-bold capitalize leading-[16px] text-white btn-anim'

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
  <div className="mb-16 last:mb-0">
    <input {...p} placeholder={label} aria-label={label} className={input} />
  </div>
)

export function Login() {
  const [reset, setReset] = useState(false)
  const [msg, setMsg] = useState('')
  if (reset) return (
    <Shell title="Reset your password">
      <p className="mb-8 text-[16px]">We will send you an email to reset your password</p>
      <form onSubmit={(e) => { e.preventDefault(); setMsg('Accounts are not available in this replica (no Shopify backend).') }}>
        <Field label="Email" type="email" name="email" required autoComplete="email" />
        <button className={btn}>Submit</button>
      </form>
      {msg && <p className="text-[16px] text-black">{msg}</p>}
      <button onClick={() => setReset(false)} className="font-sans text-[22.4px] leading-[32px] underline">Cancel</button>
    </Shell>
  )
  return (
    <Shell title="Login">
      <form onSubmit={(e) => { e.preventDefault(); setMsg('Accounts are not available in this replica (no Shopify backend).') }}>
        <Field label="Email" type="email" name="customer[email]" required autoComplete="email" />
        <Field label="Password" type="password" name="customer[password]" required autoComplete="current-password" />
        <div className="text-left"><button type="button" onClick={() => setReset(true)} className="mt-4 font-sans text-[22.4px] leading-[32px] underline">Forgot your password?</button></div>
        <button className={btn}>Sign in</button>
      </form>
      {msg && <p className="mb-4 text-[16px] text-black">{msg}</p>}
      <Link to="/account/register" className="text-[22.4px] leading-[32px] underline">Create account</Link>
    </Shell>
  )
}

export function Register() {
  const [msg, setMsg] = useState('')
  return (
    <Shell title="Create account">
      <form onSubmit={(e) => { e.preventDefault(); setMsg('Accounts are not available in this replica (no Shopify backend).') }}>
        <Field label="First name" name="customer[first_name]" autoComplete="given-name" />
        <Field label="Last name" name="customer[last_name]" autoComplete="family-name" />
        <Field label="Email" type="email" name="customer[email]" required autoComplete="email" />
        <Field label="Password" type="password" name="customer[password]" required autoComplete="new-password" />
        <button className={btn}>Create</button>
      </form>
      {msg && <p className="text-[16px] text-black">{msg}</p>}
    </Shell>
  )
}
