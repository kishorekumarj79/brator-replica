import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import filters from '../data/filters.json'
import site from '../data/site.json'
import ProductCard from '../components/ProductCard'
import { Banner } from '../components/Bits'
import { RecentlyViewed, Rule } from '../components/Section'
import { useStore } from '../context/StoreContext'
import { cdn, money, price } from '../lib'

export const SORTS = [
  ['manual', 'Featured'], ['relevance', 'Most relevant'], ['best-selling', 'Best selling'],
  ['title-ascending', 'Alphabetically, A-Z'], ['title-descending', 'Alphabetically, Z-A'],
  ['price-ascending', 'Price, low to high'], ['price-descending', 'Price, high to low'],
  ['created-ascending', 'Date, old to new'], ['created-descending', 'Date, new to old'],
]
export const sortProducts = (list, key) => {
  const l = [...list]
  const by = {
    'title-ascending': (a, b) => a.title.localeCompare(b.title),
    'title-descending': (a, b) => b.title.localeCompare(a.title),
    'price-ascending': (a, b) => price(a) - price(b),
    'price-descending': (a, b) => price(b) - price(a),
    'created-ascending': (a, b) => a.created_at.localeCompare(b.created_at),
    'created-descending': (a, b) => b.created_at.localeCompare(a.created_at),
  }[key]
  return by ? l.sort(by) : l
}
const PER_PAGE = 16
const SELECT_BG = "url(\"data:image/svg+xml;charset=US-ASCII,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 16 16'%3E%3Cpath d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3E%3C/svg%3E\")"

export function CollectionBanner({ title = 'Customwheels' }) {
  return (
    <Banner title={title} to="/collections/all" img={cdn(site.assets.collectionBanner, 1600)}>
      When you are about to invest in customwheels you want to get the best<br />bang for the buck, which is why we ensure that all of the rims we've selected<br />for you are made by the names you can trust.
    </Banner>
  )
}

// .brator-current-vehicle
export function SearchVehicle() {
  return (
    <section className="pt-[30px]">
      <div className="container-b">
        <div className="flex flex-col items-start justify-between gap-4 rounded-[8px] border-[0.667px] border-primary bg-[#fff5f3] px-[35px] py-[25px] md:flex-row md:items-center">
          <div>
            <p className="mb-[10px] text-[13px] uppercase leading-[21.996px]">Search YOUR VEHICLE</p>
            <h4 className="relative text-[30px] font-bold leading-[21.99px]">Search anything <span className="font-normal leading-[32px]">from sidebar</span></h4>
          </div>
          <a href="#filters" className="btn-fill font-sans">Got to Search</a>
        </div>
      </div>
    </section>
  )
}

function FilterGroup({ title, children }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="relative mb-[30px] border-b-[0.667px] border-line pb-[30px] last:mb-0 last:border-0 last:pb-0">
      <button type="button" onClick={() => setOpen(!open)} className="relative flex h-[18px] w-full items-center justify-between font-sans">
        <h4 className="relative text-[14px] font-bold capitalize leading-[16.8px]">{title}</h4>
        <span className="flex w-[23px] items-center justify-end">
          <svg viewBox="0 0 16 16" className={`h-[12px] w-[12px] fill-black transition ${open ? 'rotate-180' : ''}`}><path fillRule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z" /></svg>
        </span>
      </button>
      {open && <div className="mt-5">{children}</div>}
    </div>
  )
}

function Check({ label, count, checked, onChange }) {
  return (
    <label className="relative flex h-[32px] items-center justify-between">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0" />
      <span className="relative flex w-full items-center justify-between pl-[30px] text-[14px] leading-[32px] text-body before:absolute before:left-0 before:top-[6px] before:block before:h-5 before:w-5 before:rounded-[3px] before:border before:border-[#c4c4c4] before:bg-white peer-checked:before:border-primary peer-checked:before:bg-primary peer-checked:before:bg-[url('data:image/svg+xml;utf8,%3Csvg%20fill=%27white%27%20viewBox=%270%200%2016%2016%27%20xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cpath%20d=%27M13.854%203.646a.5.5%200%200%201%200%20.708l-7%207a.5.5%200%200%201-.708%200l-3.5-3.5a.5.5%200%201%201%20.708-.708L6.5%2010.293l6.646-6.647a.5.5 0%200%201%20.708%200z%27/%3E%3C/svg%3E')] peer-checked:before:bg-[length:16px] peer-checked:before:bg-center peer-checked:before:bg-no-repeat">
        <span className="uppercase">{label}</span><span className="uppercase">{`(${count})`}</span>
      </span>
    </label>
  )
}

export default function Collection() {
  const { handle } = useParams()
  const [params, setParams] = useSearchParams()
  const { products: ALL, categories, inCollection, getCategory, refreshCatalog, loading } = useStore()
  const right = params.get('view') === 'right-sidebar'
  const sort = params.get('sort_by') || 'title-ascending'
  const page = Number(params.get('page') || 1)
  const typeQ = handle === 'types' ? params.get('q') || '' : ''

  useEffect(() => {
    refreshCatalog()
  }, [handle, typeQ, refreshCatalog])

  const base = useMemo(() => {
    if (handle === 'all') return ALL
    if (handle === 'types') {
      return ALL.filter((p) => p.type?.toLowerCase() === typeQ.toLowerCase())
    }
    return inCollection(handle)
  }, [ALL, handle, typeQ, inCollection])

  const baseHandles = useMemo(() => new Set(base.map((p) => p.handle)), [base])

  const min = params.get('filter.v.price.gte')
  const max = params.get('filter.v.price.lte')
  const availFilter = params.getAll('filter.v.availability')
  const selectedTypes = params.getAll('filter.p.product_type')

  // Merge static vehicle filters with dynamic product types from MongoDB
  const dynamicProductTypes = useMemo(() => {
    const map = new Map()
    for (const c of categories) {
      map.set(c.name, [])
    }
    for (const p of base) {
      const t = p.type || 'Auto Parts'
      if (!map.has(t)) map.set(t, [])
      map.get(t).push(p.handle)
    }
    return [...map.entries()]
      .map(([name, handles]) => ({ label: name, value: name, products: handles }))
      .filter((v) => v.products.length > 0)
  }, [categories, base])

  const active = useMemo(
    () =>
      filters.map((g) => {
        if (g.param === 'filter.p.product_type') {
          return { ...g, values: dynamicProductTypes, selected: selectedTypes }
        }
        return { ...g, selected: params.getAll(g.param) }
      }),
    [dynamicProductTypes, selectedTypes, params]
  )

  const list = useMemo(() => {
    let l = base
    for (const g of active) {
      if (g.selected.length) {
        const ok = new Set(g.values.filter((v) => g.selected.includes(v.value)).flatMap((v) => v.products))
        l = l.filter((p) => ok.has(p.handle))
      }
    }
    if (availFilter.length) {
      l = l.filter((p) => {
        const inStock = (p.stockQuantity ?? 0) > 0
        if (availFilter.includes('in-stock') && inStock) return true
        if (availFilter.includes('out-of-stock') && !inStock) return true
        return false
      })
    }
    if (min) l = l.filter((p) => price(p) >= Number(min))
    if (max) l = l.filter((p) => price(p) <= Number(max))
    return sortProducts(l, sort)
  }, [base, active, availFilter, min, max, sort])

  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE))
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const highest = Math.max(0, ...base.flatMap((p) => (p.variants?.length ? p.variants.map((v) => v.price) : [p.sellingPrice || 0])))
  const [view, setView] = useState('grid')
  const set = (mut) => { const p = new URLSearchParams(params); mut(p); p.delete('page'); setParams(p) }
  const toggle = (param, value) => set((p) => {
    const cur = p.getAll(param); p.delete(param)
    ;(cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value]).forEach((v) => p.append(param, v))
  })
  const anyActive = active.some((g) => g.selected.length) || availFilter.length || min || max
  const pageUrl = (n) => { const p = new URLSearchParams(params); p.set('page', n); return `?${p}` }

  const bannerTitle =
    handle === 'types' && typeQ
      ? typeQ
      : handle !== 'all'
      ? getCategory(handle)?.name || handle.replace(/-/g, ' ')
      : 'Customwheels'

  const sidebar = (
    <div className="w-full px-3 lg:w-1/4">
      <form id="filters" onSubmit={(e) => e.preventDefault()} className="mb-[30px] rounded-[5px] bg-[#f4f5f9] px-[25px] py-[30px]">
        {anyActive && <button type="button" onClick={() => setParams(right ? { view: 'right-sidebar' } : {})} className="mb-5 font-sans text-[14px] font-bold text-primary underline">Clear all</button>}
        <FilterGroup title="Price">
          <div className="leading-[32px]"><span className="text-[14px]">{`The highest price is ${money(highest)}`}</span></div>
          <div className="mt-3 flex justify-between gap-[10px]">
            {[['min', 'filter.v.price.gte', min], ['max', 'filter.v.price.lte', max]].map(([lbl, key, val]) => (
              <div key={key} className="relative w-[110px] rounded-[5px] bg-white">
                <div className="absolute left-[13px] top-[13px] text-[13px] leading-[32px] text-muted"><span className="leading-[17px]">$</span> {lbl}</div>
                <input type="number" inputMode="decimal" defaultValue={val || ''} placeholder={lbl === 'min' ? '0' : String(Math.ceil(highest))}
                  onBlur={(e) => set((p) => (e.target.value ? p.set(key, e.target.value) : p.delete(key)))}
                  onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                  className="relative h-[57px] w-full bg-transparent px-[13px] pt-[13px] text-[15px] text-[#222222] outline-none" />
              </div>
            ))}
          </div>
        </FilterGroup>
        <FilterGroup title="Availability">
          <Check label="In Stock" count={base.filter((p) => (p.stockQuantity ?? 0) > 0).length} checked={availFilter.includes('in-stock')} onChange={() => toggle('filter.v.availability', 'in-stock')} />
          <Check label="Out of Stock" count={base.filter((p) => (p.stockQuantity ?? 0) <= 0).length} checked={availFilter.includes('out-of-stock')} onChange={() => toggle('filter.v.availability', 'out-of-stock')} />
        </FilterGroup>
        {active.map((g) => {
          const values = g.values.map((v) => ({ ...v, count: v.products.filter((h) => baseHandles.has(h)).length })).filter((v) => v.count)
          if (!values.length) return null
          return (
            <FilterGroup key={g.param} title={g.title}>
              {values.map((v) => <Check key={v.value} label={v.label} count={v.count} checked={g.selected.includes(v.value)} onChange={() => toggle(g.param, v.value)} />)}
            </FilterGroup>
          )
        })}
      </form>
    </div>
  )

  return (
    <>
      <CollectionBanner title={bannerTitle} />
      <SearchVehicle />
      <section className="pt-[50px]">
        <div className="container-b">
          <div className={`row-b ${right ? 'flex-row-reverse' : ''}`}>
            {sidebar}
            <div className="w-full px-3 lg:w-3/4">
              <div className="flex flex-wrap items-center justify-between gap-y-3 pb-[30px]">
                <div className="flex items-center"><span className="mr-[5px] text-[14px] font-semibold leading-[18px]">{`${list.length} product${list.length === 1 ? '' : 's'}`}</span></div>
                <div className="flex items-center justify-end">
                  <p className="m-0 mr-5">Sort by:</p>
                  <select value={sort} onChange={(e) => set((p) => p.set('sort_by', e.target.value))} aria-label="Sort by"
                    className="relative h-[39px] w-[200px] appearance-none rounded-[5px] bg-[#f4f5f9] bg-[length:12px] bg-[right_15px_center] bg-no-repeat px-[15px] py-[10px] text-[17px] text-black"
                    style={{ backgroundImage: SELECT_BG }}>
                    {SORTS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                  </select>
                  <div className="flex w-[180px] items-center justify-end">
                    {[['grid', 'M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5v-3zm8 0A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5v-3zm-8 8A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5v-3zm8 0A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5v-3z'],
                      ['list', 'M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5z']].map(([v, d]) => (
                      <button key={v} type="button" onClick={() => setView(v)} aria-label={`${v} view`}
                        className={`ml-[10px] flex h-[40px] w-[40px] items-center justify-center rounded-[5px] px-[6px] py-px ${view === v ? 'bg-primary text-white' : 'bg-[#f4f5f9] text-black'}`}>
                        <svg viewBox="0 0 16 16" className="h-4 w-4 fill-current"><path fillRule="evenodd" d={d} /></svg>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              {loading && ALL.length === 0 ? (
                <p className="py-10 text-center text-muted">Loading products...</p>
              ) : shown.length === 0 ? (
                <p className="py-10 text-center">No products found. <button className="font-sans text-primary underline" onClick={() => setParams({})}>Clear all</button></p>
              ) : (
                <div className="flex flex-wrap items-start justify-start gap-[30px]">
                  {shown.map((p) => <div key={p._id || p.handle} className={view === 'list' ? 'w-full' : 'w-full sm:w-[calc((100%-30px)/2)] md:w-[calc((100%-60px)/3)] xl:w-[calc((100%-90px)/4)]'}><ProductCard p={p} list={view === 'list'} /></div>)}
                </div>
              )}
              {pages > 1 && (
                <div className="relative mt-[100px] flex items-center justify-center text-center">
                  {page > 1 && <Link to={pageUrl(page - 1)} className="mx-1 mb-[10px] flex h-[33px] items-center justify-center rounded-[3px] border-[0.667px] border-[#edeef2] bg-white px-[15px] text-[#a7a8bc] page-anim"><svg viewBox="0 0 16 16" className="mr-[5px] h-4 w-4 fill-current"><path fillRule="evenodd" d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8z" /></svg>Prev</Link>}
                  {Array.from({ length: pages }, (_, i) => i + 1).map((n) => n === page
                    ? <span key={n} className="mx-1 mb-[10px] flex h-[33px] w-[35px] items-center justify-center rounded-[3px] border-[0.667px] border-primary bg-primary text-white">{n}</span>
                    : <Link key={n} to={pageUrl(n)} className="mx-1 mb-[10px] flex h-[33px] w-[35px] items-center justify-center rounded-[3px] border-[0.667px] border-[#edeef2] bg-white text-[#a7a8bc] page-anim">{n}</Link>)}
                  {page < pages && <Link to={pageUrl(page + 1)} className="mx-1 mb-[10px] flex h-[33px] w-[82px] items-center justify-center rounded-[3px] border-[0.667px] border-[#edeef2] bg-white text-[#a7a8bc] page-anim">Next<svg viewBox="0 0 16 16" className="ml-[5px] h-4 w-4 fill-current"><path fillRule="evenodd" d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8z" /></svg></Link>}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      <div className="pt-[71px]"><Rule /></div>
      <RecentlyViewed title="Recently Viewed" />
    </>
  )
}
