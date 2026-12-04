import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DB_KEY } from '../api/mock'

// Replica of Shopify's storefront password page (values from its inline stylesheet; 1rem = 10px there).
// The Shopify logo that sits above the title on the original is intentionally left out (no Shopify branding);
// an empty block of the same size keeps every other element in exactly the same place.
const PASSWORD = import.meta.env.VITE_STORE_PASSWORD ?? '1'
export const UNLOCK_KEY = 'brator-unlocked'
export const isUnlocked = () => { try { return !PASSWORD || localStorage.getItem(UNLOCK_KEY) === '1' } catch { return true } }

// Logout: wipe everything this site keeps in the browser (unlock flag, tokens, cart, wishlist, recently viewed)
// and reload on the password screen, so no in-memory state survives and the store is locked again.
export function lockStore() {
  try {
    const demoDb = localStorage.getItem(DB_KEY) // keep the frontend-only demo data (admin changes, accounts, orders)
    localStorage.clear(); sessionStorage.clear()
    if (demoDb) localStorage.setItem(DB_KEY, demoDb)
  } catch { /* storage unavailable */ }
  window.location.replace('/password')
}

const FONT = 'ShopifySans, -apple-system, BlinkMacSystemFont, "San Francisco", "Segoe UI", Roboto, "Helvetica Neue", sans-serif'

export default function Password() {
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)
  const nav = useNavigate()

  const submit = (e) => {
    e.preventDefault()
    if (value === PASSWORD) {
      try { localStorage.setItem(UNLOCK_KEY, '1') } catch { /* storage unavailable */ }
      nav('/', { replace: true })
    } else setError(true)
  }

  return (
    <div className="min-h-screen bg-white text-[16px] leading-[22px] text-[#212b36] antialiased" style={{ fontFamily: FONT }}>
      <div className="mx-auto box-border min-h-[calc(100vh-50px)] max-w-[450px] px-5 pb-[60px] pt-5 min-[601px]:pt-[20vh] [@media(min-height:1025px)]:pt-[20vh]">
        <div className="mb-[30px] h-[34px] w-[200px] min-[500px]:mb-[70px]" aria-hidden="true" />
        <div className="content">
          <div className="relative mb-8">
            <h2 className="mb-[10px] text-left text-[32px] font-light leading-[30px] text-[#31373D]"><b className="font-bold">Brator parts</b></h2>
            <p className="m-0 text-[16px] leading-[22px] text-[#6c6c6c]">This store is password protected. Use the password to enter the store.</p>
          </div>
          <div className="relative mb-8">
            <form onSubmit={submit} acceptCharset="UTF-8">
              <div className="-m-2 flex flex-col flex-wrap">
                <div className="m-0 box-border flex flex-col p-2">
                  <div className="-mx-1 flex flex-wrap items-baseline justify-between">
                    <label htmlFor="password" className="mx-1 mb-1 text-[16px] leading-[24px]">Enter store password</label>
                  </div>
                  <input type="password" id="password" name="password" autoComplete="nope" value={value}
                    onChange={(e) => { setValue(e.target.value); setError(false) }}
                    className={`m-0 box-border block h-auto max-h-[52px] w-full min-w-[75px] rounded-[3px] border p-4 text-[13.3333px] outline-none transition-shadow focus:border-[#108043] focus:shadow-[0_0_0_1px_#108043] ${error ? 'border-[#bf0711] bg-[#fbeae5]' : 'border-[#c4cdd5]'}`}
                    style={{ fontFamily: 'Arial, sans-serif' }} />
                  <div className="mt-2">
                    {error && (
                      <div className="inline-flex text-[15px] text-[#bf0711]">
                        <svg viewBox="0 0 20 20" className="mr-1 h-5 w-5 shrink-0 self-start fill-[#de3618]" aria-hidden="true"><path d="M10 0C4.486 0 0 4.486 0 10s4.486 10 10 10 10-4.486 10-10S15.514 0 10 0zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8zm-1-5h2v2H9v-2zm0-8h2v6H9V5z" /></svg>
                        Password incorrect
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <button type="submit"
                className="my-[15px] inline-block cursor-pointer select-none appearance-none rounded-[4px] border border-transparent bg-[#008060] px-[29px] py-4 text-center text-[16px] font-bold leading-[1.133] text-white shadow-[0_5px_15px_0_rgba(0,0,0,0.15)] transition-[background-color,border-color,box-shadow,color] duration-150 hover:bg-[#004c3f] hover:shadow-[0_5px_25px_0_rgba(0,0,0,0.25)] focus:shadow-[0_0_3px_3px_rgba(0,128,96,0.5)] focus:outline-0"
                style={{ fontFamily: 'ShopifySans, Helvetica, Arial, sans-serif' }}>Enter</button>
            </form>
          </div>
          <div className="relative mb-8">
            <div><span> Are you the store owner? <a href="/admin/login" className="inline text-[#479ccf]"> Log in here </a> </span></div>
          </div>
        </div>
      </div>
    </div>
  )
}
