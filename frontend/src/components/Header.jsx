import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from './Icon'
import MiniCart from './MiniCart'
import site from '../data/site.json'
import { MAIN_MENU, CATEGORY_MENU } from '../data/nav'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { cdn } from '../lib'

const L = ({ to, ...p }) => (to?.startsWith('#') ? <a href={to} {...p} /> : <Link to={to} {...p} />)

// .click-item-count span
const Badge = ({ n }) => (
  <span className="absolute bottom-[4px] right-[-2px] h-[21px] w-[20px] rounded-full bg-primary text-center text-[11px] font-semibold leading-[20px] text-white">{n}</span>
)

function IconLink({ icon, count, onClick, label, children, className = '' }) {
  return (
    <a href="#_" aria-label={label} onClick={(e) => { e.preventDefault(); onClick?.() }} className={`flex h-[36px] items-center font-semibold ${className}`}>
      <span className="relative block w-[30px] text-white"><Icon name={icon} className="text-[26px]" />{count !== undefined && <Badge n={count} />}</span>
      {children}
    </a>
  )
}

function SearchForm() {
  const [q, setQ] = useState('')
  const nav = useNavigate()
  return (
    <form onSubmit={(e) => { e.preventDefault(); nav(`/search?q=${encodeURIComponent(q)}&options%5Bprefix%5D=last`) }} className="relative flex">
      <input type="search" name="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search"
        className="h-[45px] w-full rounded-[4px] border-[0.667px] border-line2 bg-soft py-[13px] pl-5 pr-[13px] text-[14px] text-black outline-none" />
      <button aria-label="Search" className="absolute right-0 top-0 flex h-[45px] w-[60px] items-center justify-center rounded-r-[3px] bg-primary text-white hk">
        <Icon name="search" className="text-[22px]" />
      </button>
    </form>
  )
}

function SlideMenu({ open, onClose }) {
  const [openIdx, setOpenIdx] = useState(null)
  return (
    <div className={`fixed inset-0 z-[99] transition-all duration-500 ${open ? 'visible opacity-100' : 'invisible opacity-0'}`}>
      <div onClick={onClose} className="fixed inset-0 bg-[#0000007a]" />
      <div className={`fixed top-0 z-[100] h-full w-full max-w-[300px] overflow-auto bg-white transition-all duration-[400ms] ${open ? 'left-0' : '-left-[30px]'}`}>
        <div className="w-full p-5 text-right">
          <button onClick={onClose} aria-label="Close menu" className="float-right text-primary"><Icon name="close" className="text-[30px]" /></button>
        </div>
        <div className="clear-both bg-white pb-[50px]">
          <ul>
            {MAIN_MENU.map((m, i) => (
              <li key={m.title} className="w-full">
                <L to={m.url} onClick={(e) => { if (m.children) { e.preventDefault(); setOpenIdx(openIdx === i ? null : i) } else onClose() }}
                  className="relative flex w-full items-center justify-between border-b border-[#e9e9e9] px-[25px] py-[10px] text-[14px] font-semibold uppercase leading-[24px] text-black hover:bg-[#fbfbfb]">
                  {m.title}
                  {m.hot && <span className="absolute right-[25px] top-[13px] h-[18px] w-[33px] rounded-[3px] bg-primary text-center font-inter text-[9px] font-semibold leading-[17px] tracking-[1px] text-white">Hot</span>}
                  {m.children && <span className={`rounded-[3px] bg-primary p-1 text-white transition ${openIdx === i ? 'rotate-180' : ''}`}><Icon name="chevronDown" className="block text-[14px]" /></span>}
                </L>
                {m.children && openIdx === i && (
                  <ul>
                    {m.children.flatMap((c) => [c, ...(c.children || []).map((g) => ({ ...g, deep: true }))]).map((c) => (
                      <li key={c.title}><L to={c.url} onClick={onClose} className={`block w-full border-b border-[#e9e9e9] py-[10px] pr-[25px] text-[14px] font-semibold uppercase leading-[24px] text-black hover:bg-[#fbfbfb] ${c.deep ? 'pl-[70px]' : 'pl-[50px]'}`}>{c.title}</L></li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

// .brator-header-menu-area.scroll-menu (white menu bar that appears on scroll, >= 993px)
function ScrollMenu({ show }) {
  return (
    <div className={`fixed left-0 top-0 z-[4] hidden w-full border-b border-[#e9e9e9] bg-white lg:block ${show ? 'visible opacity-100' : 'invisible opacity-0'}`}>
      <div className="container-b">
        <ul className="flex items-center">
          {MAIN_MENU.map((m) => (
            <li key={m.title} className="group relative">
              <L to={m.url} className={`relative inline-flex items-center px-[15px] py-[15px] text-[14px] font-bold capitalize leading-[32px] text-black ${m.children ? 'hover:text-primary' : 'hk'}`}>
                {m.title}
                {m.children && <Icon name="chevronDown" className="relative top-[2px] ml-1 text-[12px]" />}
                {m.hot && <span className="absolute right-[-10px] top-[4px] h-[18px] w-[33px] rounded-[3px] bg-primary text-center font-inter text-[9px] font-semibold leading-[17px] tracking-[1px] text-white">Hot</span>}
              </L>
              {m.children && (
                <ul className="invisible absolute left-0 top-[calc(100%+10px)] z-[1] w-[200px] rounded-[3px] bg-dark opacity-0 transition-all group-hover:visible group-hover:top-full group-hover:opacity-100">
                  {m.children.map((c) => (
                    <li key={c.title} className="group/sub relative">
                      <L to={c.url} className="w-full px-5 py-[10px] text-[14px] font-bold capitalize leading-[32px] text-white hover:text-primary">{c.title}</L>
                      {c.children && (
                        <ul className="invisible absolute left-full top-0 w-[200px] rounded-[3px] bg-dark opacity-0 group-hover/sub:visible group-hover/sub:opacity-100">
                          {c.children.map((g) => <li key={g.title}><L to={g.url} className="w-full px-5 py-[10px] text-[14px] font-bold capitalize leading-[32px] text-white hk">{g.title}</L></li>)}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default function Header() {
  const { count, wishlist, miniOpen, setMiniOpen } = useCart()
  const { isAuthenticated, customer } = useAuth()
  const { categories } = useStore()
  const [slide, setSlide] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const nav = useNavigate()

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 212)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const dropdownCats = categories.length > 0
    ? categories.slice(0, 12).map((c) => ({ title: c.name, url: `/collections/types?q=${encodeURIComponent(c.name)}` }))
    : CATEGORY_MENU

  return (
    <header className="relative z-20">
      {/* .brator-header-top-bar-area */}
      <div className="hidden bg-darker py-[15px] xl:block">
        <div className="container-b">
          <div className="row-b">
            <div className="flex w-1/2 px-3">
              <p className="m-0 flex gap-1 text-[13px] leading-[28px] text-white">
                <span className="leading-[32px] text-primary">BLACK FRIDAY</span><span className="leading-[32px]">: Discount up to</span>
                <span className="leading-[32px] text-primary">50%</span><span className="leading-[32px]">contact us for</span>
                <b className="font-bold italic leading-[32px]">coupons - Brator50</b>
              </p>
            </div>
            <div className="flex w-1/2 items-center justify-end px-3">
              <a href="#_" className="hk relative mr-[17px] border-r-[0.667px] border-input pr-[17px] text-[13px] leading-[20px] text-white">Sell on Brator</a>
              <a href="#_" className="hk relative mr-[17px] border-r-[0.667px] border-input pr-[17px] text-[13px] leading-[20px] text-white">Get Offer</a>
              <Link to="/admin/login" className="hk relative text-[13px] leading-[20px] text-white">Admin Login</Link>
            </div>
          </div>
        </div>
      </div>

      {/* .brator-header-area.header-three.dark-bg */}
      <div className="bg-dark py-[30px]">
        <div className="container-b">
          <div className="row-b items-start">
            <div className="w-full px-3 xl:w-1/3 xxl:w-1/4">
              <div className="flex h-[38px] items-center justify-between">
                <Link to="/" className="grid"><img src={cdn(site.assets.logoWhite, 382)} alt="Brator parts" width="191" height="35" className="h-[35px] w-[191px]" /></Link>
                <button onClick={() => setSlide(true)} aria-label="Open menu" className="relative top-[4px] h-[38px] w-[35px] text-white xl:mr-5 xxxl:hidden">
                  <Icon name="menu" className="rotate-90 text-[35px]" />
                </button>
              </div>
            </div>
            <div className="hidden px-3 xl:block xl:w-1/3 xxl:w-5/12"><SearchForm /></div>
            <div className="w-full px-3 xl:w-1/3">
              <div className="mt-[15px] flex items-center justify-center border-t-[0.667px] border-line pt-5 xl:mt-0 xl:justify-end xl:border-0 xl:pt-0">
                <IconLink icon="searchIcon" label="Search" onClick={() => nav('/search')} className="mr-[30px] xl:hidden" />
                <IconLink icon="heart" label="Wishlist" count={wishlist.length} onClick={() => nav('/wishlist')} />
                <div className="relative ml-[38px]">
                  <IconLink icon="cart" label="Cart" count={count} onClick={() => setMiniOpen(!miniOpen)} />
                  <MiniCart />
                </div>
                <Link to={isAuthenticated ? '/account' : '/account/login'} className="ml-[35px] flex h-[36px] items-center font-semibold">
                  <span className="relative block w-[30px] text-white"><Icon name="user" className="text-[26px]" /></span>
                  <b className="relative -top-1 ml-[10px] hidden text-[14px] font-normal leading-[32px] text-white xl:inline">
                    {isAuthenticated ? (customer?.firstName || 'My Account') : 'Sign In'}
                  </b>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* .brator-header-menu-area.dark-bg.cat-header (>= 1300px) */}
      <div className="relative hidden bg-dark min-[1300px]:block">
        <div className="container-b">
          <div className="row-b">
            <div className="flex w-full items-center px-3">
              <div className="group relative flex h-[45px] w-[275px] items-center justify-start rounded-t-[5px] bg-primary px-5 pb-3 pt-[15px]">
                <span className="mr-3 flex h-[45px] items-center text-white"><Icon name="catMenu" className="block text-[15px]" /></span>
                <span className="text-[15px] leading-[32px] text-white">All Categories</span>
                <div className="ml-auto flex h-[45px] items-center text-white"><Icon name="chevronDown" className="block text-[15px]" /></div>
                <div className="invisible absolute left-0 top-[calc(100%+10px)] z-[9] max-h-[420px] w-full overflow-y-auto bg-white opacity-0 shadow-md transition-all duration-300 group-hover:visible group-hover:top-full group-hover:opacity-100">
                  {dropdownCats.map((c) => <Link key={c.url} to={c.url} className="block w-full border-b border-[#0000000a] px-5 py-[5px] text-[16px] leading-[32px] text-black hover:text-primary">{c.title}</Link>)}
                </div>
              </div>
              {/* full menu + quick links only on >= 1600px */}
              <ul className="hidden items-center xxxl:flex">
                {MAIN_MENU.map((m) => (
                  <li key={m.title} className="relative"><L to={m.url} className={`relative px-[15px] pt-[10px] text-[15px] capitalize text-white ${m.children ? 'hover:text-primary' : 'hk'}`}>{m.title}</L></li>
                ))}
              </ul>
              <div className="ml-auto mt-[5px] hidden items-center justify-end xxxl:flex">
                <Link to={isAuthenticated ? '/account' : '/pages/order-status'} className="ml-10 flex items-center text-white"><Icon name="trackOrder" className="mr-2 text-[15px]" /><span className="text-[15px]">Track Order</span></Link>
                <Link to="/collections/deals-of-the-week" className="ml-10 flex items-center text-white"><Icon name="hotProduct" className="mr-2 text-[15px]" /><span className="text-[15px]">Hot Product</span></Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ScrollMenu show={scrolled} />
      <SlideMenu open={slide} onClose={() => setSlide(false)} />
    </header>
  )
}
