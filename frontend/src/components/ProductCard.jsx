import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'
import { Spinner } from './Bits'
import { useCart } from '../context/CartContext'
import { cdn, money, price, compareAt, offBadge, soldOut, firstVariant, productUrl, typeUrl } from '../lib'

const STAR = 'M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.8z'
export function Stars({ rating = 0, size = 14 }) {
  return (
    <div className="flex items-center justify-start">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 20 20" style={{ width: size, height: size }} className={i <= rating ? 'fill-[#ffba00]' : 'fill-[#cccccc]'} aria-hidden="true"><path d={STAR} /></svg>
      ))}
    </div>
  )
}

export function Price({ p, big = true }) {
  const cmp = compareAt(p)
  return (
    <div className={`${cmp ? 'flex' : 'block'} h-[32px] items-center leading-[32px]`}>
      <span className={`${big ? 'text-[20px]' : 'text-[16px]'} font-medium leading-[32px] text-primary ${cmp ? 'block h-[32px]' : 'inline'}`}>{money(price(p))}</span>
      {cmp && <s className="ml-[10px] text-[14px] leading-[14px] text-muted">{money(cmp)}</s>}
    </div>
  )
}

// .brator-product-single-item-area (Best Seller / Essential / Deals / collection grid / related)
export default function ProductCard({ p, className = '', list = false }) {
  const { add, toggleWish, wishlist, adding } = useCart()
  const [compared, setCompared] = useState(false)
  const off = offBadge(p)
  const out = soldOut(p)
  const wished = wishlist.includes(p.handle)
  if (list) return (
    // #ProductGridContainer.type-list .brator-product-single-item-area.design-three
    <div className="relative mb-px flex flex-wrap items-stretch justify-start rounded-[5px] border border-[#d4d4d4] bg-white px-5 pb-[28px] pt-5 md:flex-nowrap">
      <div className="w-full max-w-[300px] md:pr-[45px]">
        <Link to={productUrl(p)} className="grid"><img src={cdn(p.images[0], 520)} alt={p.title} loading="lazy" className="aspect-square w-full object-contain" /></Link>
      </div>
      <div className="w-full">
        <Link to={typeUrl(p.type)} className="text-[14px] font-semibold uppercase leading-[32px] tracking-[1px]">{p.type}</Link>
        <h5 className="my-[5px] text-[16px] font-normal leading-[20px]"><Link to={productUrl(p)} className="leading-[20px] hover:underline">{p.title}</Link></h5>
        <div className="mb-[15px] flex items-center"><Stars rating={p.rating} /><p className="relative top-px m-0 ml-[10px] font-light text-muted">{`${p.reviews} Reviews`}</p></div>
        <div className="rte mt-5 line-clamp-4 text-[14px] leading-[28px] text-body" dangerouslySetInnerHTML={{ __html: p.body_html.replace(/<[^>]+>/g, ' ').slice(0, 260) + '…' }} />
      </div>
      <div className="flex w-full max-w-[250px] flex-col">
        {off && <div className="mb-3 self-start rounded-[3px] bg-primary px-[10px] py-[5px] text-[12px] font-bold uppercase leading-[12px] text-white">{off}</div>}
        <Price p={p} />
        <button aria-disabled={out} onClick={() => !out && add(p.handle, firstVariant(p).id)} className={`relative mt-auto h-[44px] w-full rounded-[4px] border-2 border-primary bg-primary px-5 text-[14px] font-medium capitalize text-white btn-anim ${out ? 'cursor-not-allowed opacity-70' : ''}`}>{out ? 'Sold out' : 'Add to cart'}{adding === firstVariant(p).id && <span className="absolute right-[21px] top-[8px]"><Spinner /></span>}</button>
      </div>
    </div>
  )
  return (
    <div className={`group relative mb-px flex h-full flex-col rounded-[5px] border border-[#d4d4d4] bg-white px-5 pb-[28px] pt-5 ${className}`}>
      <div className="absolute left-0 top-0 z-[1] flex w-full items-start justify-between px-[15px] pt-[10px]">
        <div>
          {out ? <div className="inline-block rounded-[3px] bg-black px-[10px] py-[5px] text-[12px] font-bold uppercase leading-[12px] text-white">Sold out</div>
            : off ? <div className="inline-block rounded-[3px] bg-primary px-[10px] py-[5px] text-[12px] font-bold uppercase leading-[12px] text-white">{off}</div> : null}
        </div>
        <div className="invisible relative top-[10px] flex flex-col items-center opacity-0 transition-all duration-300 group-hover:visible group-hover:top-0 group-hover:opacity-100">
          <button onClick={() => toggleWish(p.handle)} aria-label="Add to wishlist" className={`grid border-0 bg-transparent text-[17px] ${wished ? 'text-primary' : 'text-[#2a2828]'}`}><Icon name="heart" /></button>
          <button onClick={() => setCompared(!compared)} aria-label="Compare" className={`mt-[2px] flex h-[27px] w-[26px] items-center justify-center rounded-[4px] border-0 bg-[#f4f5f9] text-[17px] shadow-[0_0_2px_1px_#22222212] ${compared ? 'text-primary' : 'text-[#2a2828]'}`}><Icon name="compare" /></button>
        </div>
      </div>
      <div className="flex items-center justify-center">
        <Link to={productUrl(p)} className="grid w-full text-center">
          <img src={cdn(p.images[0], 520)} alt={p.title} loading="lazy" className="aspect-square w-full object-contain" />
        </Link>
      </div>
      <div className="relative bg-white pt-[10px] transition-all duration-300 group-hover:-mt-[44px]">
        <Link to={typeUrl(p.type)} className="hk text-[14px] font-semibold uppercase leading-[32px] tracking-[1px] text-black">{p.type}</Link>
        <h5 className="my-[5px] text-[16px] font-normal leading-[20px]"><Link to={productUrl(p)} className="text-[16px] leading-[20px] text-black group-hover:underline">{p.title}</Link></h5>
        <div className="mb-[15px] flex items-center justify-start">
          <Stars rating={p.rating} />
          <p className="relative top-px m-0 ml-[10px] text-[14px] font-light leading-[28px] text-muted">{`${p.reviews} Reviews`}</p>
        </div>
        <Price p={p} />
        <div className="h-0 overflow-hidden transition-all duration-300 group-hover:h-[44px]">
            <button aria-disabled={out} onClick={() => !out && add(p.handle, firstVariant(p).id)}
            className={`relative inline-block h-[44px] w-full overflow-hidden rounded-[4px] border-2 border-primary bg-primary px-5 text-center text-[14px] font-medium capitalize leading-[14px] text-white btn-anim ${out ? 'cursor-not-allowed opacity-70' : ''}`}>
            <span className="font-sans leading-[32px]">{out ? 'Sold out' : 'Add to cart'}</span>
            {adding === firstVariant(p).id && <span className="absolute right-[6px] top-[6px]"><Spinner spin /></span>}
          </button>
        </div>
      </div>
    </div>
  )
}

// EasyDisplay "Latest Product" card (.ss-slider-layout-2-box)
export function LatestCard({ p }) {
  const { add } = useCart()
  const [vid, setVid] = useState(firstVariant(p).id)
  const v = p.variants.find((x) => x.id === vid)
  return (
    <div className="relative ml-[0.5px] border-[0.667px] border-black/25">
      <Link to={productUrl(p)} className="block"><img src={cdn(p.images[0], 540)} alt={p.title} loading="lazy" className="relative aspect-square w-full object-cover" /></Link>
      <button onClick={() => add(p.handle, vid)} aria-label="Add to cart" className="absolute left-[10px] top-[10px] flex h-[28px] w-[28px] items-center justify-center gap-[5px] bg-white p-[5px] text-[14px] text-sale shadow-[0_0_0_1px_#e5e5e5]">
        <Icon name="cart" className="text-[18px]" />
      </button>
      {v.compare_at_price > v.price && (
        <div className="absolute right-[10px] top-[10px] flex justify-end gap-[10px]"><span className="rounded-[3px] bg-sale px-2 py-[2px] text-[12px] leading-[32px] text-white">On Sale</span></div>
      )}
      <div className="relative bg-white p-5 shadow-[inset_0_1px_0_0_rgba(0,0,0,0.25)]">
        <Link to={productUrl(p)} className="hk my-2 line-clamp-2 block text-[16px] leading-[22px] text-[#121212]">{p.title}</Link>
        <div className="flex h-[34px] items-center justify-start">
          <span className="text-[16px] font-semibold leading-[21px]">{money(v.price, true)}</span>
          {v.compare_at_price > v.price && <del className="relative top-[2px] ml-[3px] text-[12px] leading-[15px]">{money(v.compare_at_price, true)}</del>}
        </div>
        {p.variants.length > 1 && (
          <select value={vid} onChange={(e) => setVid(Number(e.target.value))}
            className="relative mb-[10px] mt-[10px] h-[52px] w-full appearance-none rounded-[3px] border-[0.667px] border-[#dddddd] bg-white bg-[length:12px] bg-[right_10px_center] bg-no-repeat p-[10px] font-arial text-[14px] text-[#121212]"
            style={{ backgroundImage: "url(\"data:image/svg+xml;charset=US-ASCII,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E\")" }}>
            {p.variants.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
          </select>
        )}
      </div>
    </div>
  )
}

// Recently viewed list: the theme appends each product page you open (localStorage "raceProduct", oldest first)
const RKEY = 'brator-recent'
export const getRecent = () => { try { return JSON.parse(localStorage.getItem(RKEY)) || [] } catch { return [] } }
export const pushRecent = (handle) => {
  const cur = getRecent()
  if (!cur.includes(handle)) try { localStorage.setItem(RKEY, JSON.stringify([...cur, handle])) } catch { /* storage unavailable */ }
}

// .brator-product-single-item-area.design-one (the card the Recently Viewed slider renders)
export function RecentCard({ p }) {
  const { add, toggleWish, wishlist, adding } = useCart()
  const off = offBadge(p)
  const out = soldOut(p)
  const v = firstVariant(p)
  return (
    <div className="group relative mb-px flex h-full flex-col rounded-[5px] border-[0.667px] border-[#d4d4d4] bg-white px-5 pb-[28px] pt-5">
      <div className="absolute left-0 top-0 z-[1] flex w-full items-start justify-between px-[15px] pt-[10px]">
        <div className="h-8">{off && <div className="mt-[7px] inline-block rounded-[3px] bg-primary px-[10px] py-[5px] text-[12px] font-bold uppercase leading-[12px] text-white">{off}</div>}</div>
        <button onClick={() => toggleWish(p.handle)} aria-label="Add to wishlist" className={`-mt-[10px] grid px-[6px] py-px ${wishlist.includes(p.handle) ? 'text-primary' : 'text-black'}`}><Icon name="heart" className="text-[17px]" /></button>
      </div>
      <Link to={productUrl(p)} className="grid"><img src={cdn(p.images[0], 520)} alt={p.title} loading="lazy" className="aspect-square w-full object-contain" /></Link>
      <div className="relative bg-white pt-[10px] transition-all duration-300 group-hover:-mt-[44px]">
        <Price p={p} />
        <h5 className="mt-[10px] text-[16px] font-normal leading-[19.2px]"><Link to={productUrl(p)} className="text-[16px] leading-[20px] text-black">{p.title}</Link></h5>
        <div className="mb-[25px] mt-[10px] flex items-center justify-start">
          <Stars rating={p.rating} />
          <p className="m-0 ml-[10px] text-[14px] font-light leading-[28px] text-muted">{`${p.reviews} Reviews`}</p>
        </div>
        <div className="h-[10px] rounded-[3px] bg-soft"><span className="block h-[10px] w-[40%] rounded-[3px] bg-primary" /></div>
        <p className="m-0 text-[13px] font-semibold leading-[28px] text-muted">available items:<span className="ml-[10px] leading-[32px] text-black">{p.avail ?? 0}</span></p>
        <div className="h-0 overflow-hidden transition-all duration-300 group-hover:h-[44px]">
          <button aria-disabled={out} onClick={() => !out && add(p.handle, v.id)}
            className={`relative inline-block h-[44px] w-full overflow-hidden rounded-[4px] border-2 border-primary bg-primary px-5 text-center text-[14px] font-medium capitalize leading-[14px] text-white btn-anim ${out ? 'cursor-not-allowed opacity-70' : ''}`}>
            <span className="font-sans leading-[32px]">{out ? 'Sold out' : 'Add to cart'}</span>
            {adding === v.id && <span className="absolute right-[6px] top-[6px]"><Spinner spin /></span>}
          </button>
        </div>
      </div>
    </div>
  )
}
