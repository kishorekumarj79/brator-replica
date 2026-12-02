import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import site from '../data/site.json'
import Icon from '../components/Icon'
import { Stars, pushRecent } from '../components/ProductCard'
import { Spinner } from '../components/Bits'
import { RecentlyViewed, Rule } from '../components/Section'
import { useCart } from '../context/CartContext'
import { api } from '../api/client'
import { cdn, money, findVariant, offBadge, typeUrl } from '../lib'
import NotFound from './NotFound'

export default function Product() {
  const { handle } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    setMissing(false)
    api
      .get(`/products/${encodeURIComponent(handle)}`)
      .then(({ data }) => {
        if (active) setProduct(data.product)
      })
      .catch(() => {
        if (active) setMissing(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [handle])

  if (loading) {
    return (
      <section className="py-24 text-center">
        <div className="container-b text-[16px] text-muted">Loading product details...</div>
      </section>
    )
  }
  if (missing || !product) return <NotFound />
  return <ProductView key={product._id || product.handle} p={product} />
}

const isHex = (v) => /^#[0-9a-f]{3,8}$/i.test(v)

function ProductView({ p }) {
  useEffect(() => { pushRecent(p.handle) }, [p.handle])
  const { add, toggleWish, wishlist, adding, cartError } = useCart()
  const nav = useNavigate()
  const first = p.variants?.find((v) => v.available) || p.variants?.[0] || {
    id: `${p._id}-default`,
    options: ['Default Title'],
    price: p.sellingPrice,
    compare_at_price: p.originalPrice,
    available: p.stockQuantity > 0,
    sku: p.sku || '',
  }
  const [sel, setSel] = useState(first.options || ['Default Title'])
  const [qty, setQty] = useState(1)
  const [img, setImg] = useState(0)
  const [tab, setTab] = useState(0)
  const [compared, setCompared] = useState(false)
  const v = findVariant(p, sel) || first
  const off = offBadge(p)
  const simple = !p.options?.length || (p.options.length === 1 && p.options[0].values[0] === 'Default Title')
  const onSale = v.compare_at_price && v.compare_at_price > v.price
  const inStock = (p.stockQuantity ?? 0) > 0 && v.available !== false

  return (
    <>
      {/* .brator-product-header-layout-area.desing-two */}
      <section className="bg-white pb-[50px]">
        <div className="container-b">
          <div className="flex flex-col items-start justify-between gap-10 rounded-[8px] bg-white py-[50px] lg:flex-row lg:gap-0 lg:px-[50px]">
            {/* gallery */}
            <div className="w-full lg:w-[378px] lg:shrink-0">
              <img src={cdn(p.images?.[img] || 'files/logo.png', 760)} alt={p.title} className="inline aspect-square w-full object-contain" />
              <ul className="mt-[10px] flex flex-wrap items-center justify-start gap-[15px]">
                {(p.images || []).map((src, i) => (
                  <li key={`${src}-${i}`} className="relative h-[80px] w-[80px] text-[18px]">
                    <img src={cdn(src, 160)} alt="" className="inline h-[80px] w-[80px] object-contain" />
                    <a href="#_" onClick={(e) => { e.preventDefault(); setImg(i) }} aria-label={`Image ${i + 1}`}
                      className={`absolute inset-0 border-[0.667px] ${i === img ? 'border-primary' : 'border-soft'}`} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex w-full flex-col items-start justify-between gap-10 lg:w-[718px] lg:flex-row lg:gap-0">
              {/* info */}
              <div className="w-full lg:w-[363px]">
                <h2 className="relative text-[20px] font-normal leading-[30px]">{p.title}</h2>
                <div className="mb-[25px] mt-[5px] flex items-center justify-start">
                  {off && <div className="mr-5 w-[63px] shrink-0 rounded-[3px] bg-primary px-[10px] py-[5px] text-[12px] font-bold uppercase leading-[12px] text-white">{off}</div>}
                  <div className="flex items-center"><Stars rating={p.rating} /><p className="relative top-px m-0 ml-[10px] font-light text-muted">{`${p.reviews || 0} Reviews`}</p></div>
                </div>
                <h6 className={`relative pl-5 text-[14px] font-semibold leading-[16.8px] after:absolute after:left-0 after:top-1 after:block after:h-2 after:w-2 after:rounded-full ${inStock ? 'after:bg-[#84c601]' : 'text-primary after:bg-primary'}`}>
                  {inStock ? `In Stock (${p.stockQuantity} available)` : 'Stock Out'}
                </h6>
                <div className="mt-[30px] border-t-[0.667px] border-line pt-5">
                  <div className="flex items-center"><h5 className="relative mr-[5px] text-[14px] font-normal leading-[16.8px]">Categories:</h5><Link to={typeUrl(p.type)} className="hover-ul relative mr-[5px] text-[14px] leading-[32px] text-body">{p.type}</Link></div>
                  <div className="flex items-center"><h5 className="relative mr-[5px] text-[14px] font-normal leading-[16.8px]">Brand:</h5><span className="text-[14px] leading-[32px] text-body">{p.brand || p.vendor || 'Brator'}</span></div>
                  <div className="flex items-center"><h5 className="relative mr-[5px] text-[14px] font-normal leading-[16.8px]">Condition:</h5><span className="text-[14px] leading-[32px] text-body">{p.condition || 'New'}</span></div>
                  {p.tagsText && <div className="flex items-center"><h5 className="relative mr-[5px] text-[14px] font-normal leading-[16.8px]">Tags:</h5><span className="text-[14px] leading-[32px] text-body">{p.tagsText}</span></div>}
                  <div className="flex items-center"><h5 className="relative mr-[5px] text-[14px] font-normal leading-[16.8px]">SKU:</h5><span className="text-[14px] leading-[32px] text-body">{v.sku || p.sku || 'N/A'}</span></div>
                </div>
              </div>

              {/* .brator-product-add-to-cart */}
              <div className="w-full rounded-[8px] bg-soft px-[25px] py-[35px] lg:w-[270px]">
                <div className="mb-[25px] border-b-[0.667px] border-line pb-5">
                  <div className="flex h-[35px] items-end justify-start">
                    <span className="mr-[15px] text-[26px] font-bold leading-[32px] text-primary">{money(v.price)}</span>
                    {onSale && <s className="inline text-[24px] font-light leading-[32px] text-muted">{money(v.compare_at_price)}</s>}
                  </div>
                </div>
                {!simple && p.options.map((o, oi) => (
                  <div key={o.name} className="mb-[15px]">
                    <div className="flex items-center justify-between"><h6 className="relative text-[14px] font-semibold leading-[16.8px]">{o.name}</h6></div>
                    <div className="flex flex-wrap items-center justify-start gap-[10px] pt-[10px]">
                      {o.values.map((val) => {
                        const on = sel[oi] === val
                        const pick = () => setSel(sel.map((x, i) => (i === oi ? val : x)))
                        if (o.name === 'Color' && (p.swatches?.[val] || isHex(val))) return (
                          <button key={val} type="button" onClick={pick} aria-label={val} title={val}
                            className={`flex h-[45px] w-[45px] transition-all duration-300 items-center justify-center overflow-hidden rounded-[3px] border-2 ${on ? 'border-black' : 'border-transparent hover:border-black'}`}
                            style={isHex(val) ? { background: val } : undefined}>
                            {!isHex(val) && <img src={cdn(p.swatches[val], 100)} alt={val} className="h-[41px] w-[41px]" />}
                          </button>
                        )
                        return (
                          <button key={val} type="button" onClick={pick}
                            className={`flex h-[45px] items-center justify-center rounded-[3px] transition-all duration-300 px-[15px] py-2 font-sans text-[14px] leading-[32px] ${on ? 'bg-primary text-white' : 'bg-white text-body'}`}>{val}</button>
                        )
                      })}
                    </div>
                  </div>
                ))}
                <h6 className={`relative mb-[15px] text-[12px] font-semibold uppercase leading-[14.4px] text-body ${simple ? '' : 'mt-[25px]'}`}>Quantity</h6>
                <div className="relative flex h-[44px] rounded-[4px] border-[0.667px] border-input bg-white">
                  <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity" className="absolute left-0 top-0 z-[1] h-[43px] w-[44px] text-[20px] text-[#9595ab]">-</button>
                  <input type="number" min="1" max={p.stockQuantity || 1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} aria-label="Quantity"
                    className="h-[43px] w-full rounded-[4px] bg-white px-[13px] py-[13px] text-center text-black outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
                  <button type="button" onClick={() => setQty(qty + 1)} aria-label="Increase quantity" className="absolute right-0 top-0 h-[43px] w-[44px] text-[20px] text-[#9595ab]">+</button>
                </div>
                {cartError && <p className="mt-2 text-[12px] font-medium text-primary">{cartError}</p>}
                <button aria-disabled={!inStock} onClick={() => inStock && add(p.handle, v.id, qty)}
                  className={`relative mb-[10px] mt-5 h-[48px] w-full rounded-[4px] border-2 border-primary bg-primary px-5 py-[15px] text-[14px] font-bold capitalize leading-[16px] text-white btn-anim ${inStock ? '' : 'cursor-not-allowed opacity-70'} ${adding === v.id ? 'btn-loading' : ''}`}>
                  <span>{inStock ? 'Add to cart' : 'Sold out'}</span>
                  {adding === v.id && <span className="absolute left-1/2 top-0 -translate-x-1/2"><Spinner /></span>}
                </button>
                <button disabled={!inStock} onClick={async () => { const ok = await add(p.handle, v.id, qty); if (ok) nav('/checkout') }}
                  className="h-[48px] w-full rounded-[4px] border-2 border-black bg-black px-5 py-[15px] text-[14px] font-bold capitalize leading-[16px] text-white disabled:opacity-70 btn-anim-dark">Buy it now</button>
                <div className="mt-[5px] flex h-[105px] flex-wrap content-start items-center justify-start border-b-[0.667px] border-line pb-[10px]">
                  <button onClick={() => toggleWish(p.handle)} className="ml-auto mr-5 mt-[10px] flex items-center justify-start pr-5">
                    <Icon name="heart" className={`mr-[10px] text-[17px] ${wishlist.includes(p.handle) ? 'text-primary' : 'text-[#666666]'}`} />
                    <span className="font-sans text-[14px] leading-[32px] text-body">{wishlist.includes(p.handle) ? 'Added to Wishlist' : 'Add to Wishlist'}</span>
                  </button>
                  <button onClick={() => setCompared(!compared)} className="mx-auto mt-5 flex items-center justify-start">
                    <Icon name="compare" className={`mr-[10px] text-[17px] ${compared ? 'text-primary' : 'text-[#666666]'}`} />
                    <span className="font-sans text-[14px] leading-[32px] text-body">Compare</span>
                  </button>
                </div>
                <h6 className="relative mb-[15px] mt-[25px] text-[12px] font-semibold uppercase leading-[14.4px] text-body">Guaranteed Safe Checkout</h6>
                <img src={cdn(site.assets.payment, 440)} alt="Accepted payment methods" width="220" height="20" className="grid h-auto w-full" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Rule />
      {/* .brator-product-single-tab-area */}
      <section className="py-[100px]">
        <div className="container-b">
          <div className="flex flex-col items-start justify-start gap-10 lg:flex-row lg:gap-0">
            <div className="w-full shrink-0 rounded-[8px] bg-soft p-[50px] lg:mr-[95px] lg:w-[350px]">
              <ul className="flex flex-col items-start">
                {['Description', 'Specification', 'Reviews'].map((t, i) => (
                  <li key={t} className="w-full border-b-[0.667px] border-line2 py-[10px] text-[18px]">
                    <a href="#_" onClick={(e) => { e.preventDefault(); setTab(i) }} className={`hk relative text-[20px] leading-[32px] ${tab === i ? 'font-bold text-black' : 'text-body'}`}>{t}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="w-full min-w-0">
              {tab === 0 && <div className="rte-desc" dangerouslySetInnerHTML={{ __html: p.body_html || `<p>${p.description || 'No description available.'}</p>` }} />}
              {tab === 1 && (
                <div>
                  {(p.spec || []).map(([k, val]) => (
                    <div key={k} className="flex border-b-[0.667px] border-line py-[10px]">
                      <div className="w-1/3"><p className="m-0 text-[15px] font-semibold text-black">{k}</p></div>
                      <div className="w-2/3"><p className="m-0 text-[15px]">{val}</p></div>
                    </div>
                  ))}
                </div>
              )}
              {tab === 2 && <p className="text-[15px] text-muted">No customer reviews yet.</p>}
            </div>
          </div>
        </div>
      </section>
      <Rule /><Rule />
      <RecentlyViewed title="Recently Viewed.." />
    </>
  )
}
