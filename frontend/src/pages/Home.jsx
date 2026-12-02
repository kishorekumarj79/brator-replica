import { useState } from 'react'
import { Link } from 'react-router-dom'
import site from '../data/site.json'
import Slider from '../components/Slider'
import ProductCard, { LatestCard } from '../components/ProductCard'
import { Newsletter } from '../components/Footer'
import { ChevronRight } from '../components/Bits'
import { ArticlesFeatured } from '../components/Blog'
import { SeeAll } from '../components/Section'
import { useStore } from '../context/StoreContext'
import { cdn } from '../lib'

const LATEST = ['evolution-sport-drilled-and-slotted-brake', 'nrg-innovations-3-spoke-race-style-reinforced', 'pce®-rear-disc-brake-conversion-kit', 'protektotrim™-caprice-style-black-body-side-molding', 'z23-evolution-sport-performance-carbon-fiber-ceramic', 'double-drilled-and-slotted-brake-rotors', 'evolution-drilled-and-slotted-brake-rotors']
const BEST = ['z23-evolution', 'sport-performance-m58s', 'sport-performance', 'z23-evolution-sport', 'amalie-oil®-premium-heavy-duty-dot-3-brake-fluid', 'ansa®-exhaust-kit-efficient-replacement-exhaust']
const ESSENTIAL = ['protektotrim™-caprice-style-black-body-side-molding', 'pce®-rear-disc-brake-conversion-kit', 'double-drilled-and-slotted-brake-rotors', 'evolution-drilled-and-slotted-brake-rotors', 'z23-evolution-sport-performance-carbon-fiber-ceramic', 'nrg-innovations-3-spoke-race-style-reinforced']
const DEALS = ['evolution-drilled-and-slotted-brake-rotors', 'pyle®-rear-view-mirror-like-camera', 'amalie-oil®-premium-heavy-duty-dot-3-brake-fluid', 'pce®-rear-disc-brake-conversion-kit', 'double-drilled-and-slotted-brake-rotors', 'hd-series™-4000xs-slotted-brake-rotor']
const TABS = [['Deals of the week', 'deals-of-the-week'], ['Steering Wheels', 'steering-wheels'], ['Brakes', 'brakes'], ['Camera', 'camera']]
const CARD4 = 'basis-full sm:basis-[calc((100%-30px)/2)] lg:basis-[calc((100%-60px)/3)] xl:basis-[calc((100%-90px)/4)]'

function PoweredBy({ text, logo, logoW, className = '' }) {
  return (
    <a href="#_" className={`flex h-[43px] w-full items-center justify-center ${className}`}>
      <p className="mb-[15px] text-[12px] leading-[28px]">{text}</p>
      <img src={logo} alt="" width={logoW} className="ml-0" />
    </a>
  )
}

// Slider Revolution hero
export function Hero({ second = false }) {
  const [slide, setSlide] = useState(0)
  const alt = second && slide === 1
  return (
    <section>
      <div className="relative flex h-[551px] items-center justify-center overflow-hidden bg-[#3a3b3e] bg-cover bg-center text-center text-white md:h-[720px]"
        style={{ backgroundImage: `url(${cdn(site.assets.hero[slide], 1920)})` }}>
        {/* layer offsets measured from the top of the 720px slide: 255 / 330 / 432 */}
        <div className="absolute inset-x-0 top-[180px] flex flex-col items-center px-3 md:top-[255px]">
          <p className="m-0 inline-block text-[20px] leading-[30px] text-white md:text-[30px]">{alt ? 'Sale up to 20 % Off' : '#1 ONLINE MARKETPLACE'}</p>
          <h1 className="mt-[45px] inline-block text-[34px] font-bold leading-[40px] md:text-[60px] md:leading-[60px]">{alt ? 'Dunlon Car Tires & wheels' : 'Car Spares OEM & Atermarkets'}</h1>
          <Link to="/collections/all" className="hk mt-[42px] bg-white px-[50px] py-5 text-[16px] font-extrabold leading-[16px] tracking-[2px] text-black hover:text-white transition-all duration-300 hover:bg-primary hover:text-white">Shop Now</Link>
        </div>
        <div className="absolute right-[10.7%] top-1/2 hidden -translate-y-1/2 flex-col gap-[12px] md:flex">
          {[0, 1].map((i) => <button key={i} onClick={() => setSlide(i)} aria-label={`Slide ${i + 1}`} className={`h-3 w-3 rounded-full border-2 border-white ${slide === i ? 'bg-white' : 'bg-transparent'}`} />)}
        </div>
      </div>
      <a href="#_" className="flex h-[43px] items-center justify-end gap-[15px] text-[14px]">
        <p className="mb-[15px] text-[14px] leading-[28px]">Powered by -</p>
        <img src="https://cdn.shopify.com/extensions/01a1a167-8899-7562-96dd-b320eadb9509/slider-revolution-2-104/assets/srlogo.png" alt="" width="100" height="31" />
      </a>
    </section>
  )
}

function Categories() {
  const { categories } = useStore()
  const visibleCats = categories.filter((c) => c.showInHomeCategories !== false)
  const list = visibleCats.length > 0 ? visibleCats : categories

  return (
    <section className="bg-soft pb-[100px] pt-[90px]">
      <div className="container-b">
        <div className="mb-[35px] flex items-center justify-center"><h2 className="relative text-center text-[30px] font-semibold leading-[36px]">Shop by Categories</h2></div>
        <Slider item="basis-full sm:basis-[calc((100%-30px)/2)] md:basis-[calc((100%-90px)/4)] xl:basis-[186px]" dotsClass="mt-[26px]">
          {list.map((c) => (
            <div key={c._id || c.name} className="relative flex h-[231px] flex-col rounded-[5px] bg-white px-[17px] pb-[25px] pt-[60px] text-center">
              <div className="mb-[30px] flex h-[60px] items-center justify-center">
                <Link to={`/collections/types?q=${encodeURIComponent(c.name)}`} className="grid"><img src={cdn(c.image || 'files/categories-07.png', 300)} alt={c.name} loading="lazy" className="max-h-[60px] max-w-[150px] object-contain" /></Link>
              </div>
              <div className="flex justify-center"><Link to={`/collections/types?q=${encodeURIComponent(c.name)}`} className="hk text-[14px] font-bold leading-[23.996px]">{c.name}</Link></div>
              <div className="mt-[11px] flex justify-center">
                <Link to={`/collections/types?q=${encodeURIComponent(c.name)}`} className="relative mr-[2px] text-[12px] leading-[14px] text-body after:content-[',']">Mesh</Link>
                <Link to={`/collections/types?q=${encodeURIComponent(c.name)}`} className="relative text-[12px] leading-[14px] text-body">Billet</Link>
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </section>
  )
}

const ShopNow = () => <Link to="/collections/all" className="self-start rounded-[4px] border-2 border-primary bg-primary px-[25px] py-[10px] text-[14px] font-bold capitalize leading-[15px] text-white hover:bg-black btn-anim">Shop Now</Link>
function HotBox({ img, children }) {
  return (
    <div className="h-full min-h-[450px] rounded-[4px] bg-cover bg-right-bottom bg-no-repeat p-10" style={{ backgroundImage: `url(${cdn(img, 700)})` }}>
      <div className="flex h-[370px] flex-col justify-between">{children}</div>
    </div>
  )
}

function WhatsHot() {
  const h = site.assets.hot
  return (
    <section className="pb-[100px] pt-[100px]">
      <div className="container-b">
        <div className="mb-[35px] flex items-center justify-between"><h2 className="relative mr-[35px] text-[30px] font-semibold leading-[36px]">What's Hot</h2></div>
        <Slider item={CARD4} gap="gap-[30px]" dotsClass="mt-[26px]">
          <HotBox img={h.helix}>
            <div><p className="mb-[15px] text-[18px] leading-[28px] text-black">Keep things running smoothly</p><h2 className="relative text-[35px] font-bold uppercase leading-[35px]">Helix Engine Oils</h2></div><ShopNow />
          </HotBox>
          <HotBox img={h.dunlon}>
            <div><h2 className="relative text-[30px] font-normal leading-[36px]">Dunlon Tires&amp; Wheels</h2><div className="mt-5 inline-flex bg-[#f8c600] px-[14px]"><span className="text-[14px] font-bold uppercase leading-[32px] text-[#003bd2]">Best Choice</span></div></div><ShopNow />
          </HotBox>
          <HotBox img={h.bigSale}>
            <div><p className="mb-[15px] text-[18px] font-semibold uppercase leading-[28px] text-black">Big Season Sale Of The Year</p><h6 className="relative mb-[11px] text-[60px] font-bold uppercase leading-[72px] text-primary">35% OFF</h6></div><ShopNow />
          </HotBox>
          <HotBox img={h.superSaver}>
            <div>
              <h2 className="relative mb-3 text-[32px] font-extrabold uppercase italic leading-[38.4px]">Super Saver</h2>
              <p className="mb-[15px] text-[18px] leading-[23.4px]">Sale up to 70% for over 8,000 products</p>
              <div className="mt-[5px] inline-flex bg-lime px-[14px]"><div className="flex items-center justify-center text-[14px] uppercase leading-[32px] text-white"><span className="font-light">USE Code</span><span className="px-2 font-light opacity-50">|</span><span className="font-bold">SUPER70</span></div></div>
            </div><ShopNow />
          </HotBox>
        </Slider>
      </div>
    </section>
  )
}

function FeaturedMakes() {
  const [more, setMore] = useState(false)
  return (
    <section>
      <div className="container-b">
        <div className="mb-[35px] flex items-center justify-between"><h2 className="relative mr-[35px] text-[30px] font-semibold leading-[36px]">Featured Makes</h2></div>
        <div className="flex flex-wrap items-start justify-start gap-[15px]">
          {site.makes.map((m, i) => (
            <div key={m} className={`group w-full rounded-[3px] border-[0.667px] border-[#d3d3d3] bg-white px-[15px] py-[10px] hover:border-primary sm:w-[calc(50%-15px)] lg:w-[calc(20%-15px)] ${i >= 10 && !more ? 'hidden' : ''}`}>
              <Link to={m === 'Rangover' ? '/collections/all' : '/collections'} className="hk flex items-center justify-between text-[16px] leading-[16px] text-black group-hover:underline">
                <span className="leading-[32px]">{m}</span><ChevronRight className="text-[20px]" />
              </Link>
            </div>
          ))}
        </div>
        <div className="py-[70px] text-center leading-[32px]">
          <button onClick={() => setMore(!more)} className="leading-[32px]">
            <span><b className="mr-[15px] inline font-sans text-[15px] font-semibold uppercase leading-[32px]">{more ? 'View Less' : 'View More'}</b>
              <svg viewBox="0 0 16 16" className={`inline h-4 w-4 fill-black align-middle transition ${more ? 'rotate-180' : ''}`}><path fillRule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z" /></svg>
            </span>
          </button>
        </div>
      </div>
    </section>
  )
}

function LatestProduct() {
  const { products, byHandles } = useStore()
  const newestAdded = products.filter((p) => !LATEST.includes(p.handle)).slice(0, 4)
  const list = [...newestAdded, ...byHandles(LATEST)].slice(0, 8)

  return (
    <section className="pb-[70px] pt-5">
      <div className="px-[15px]">
        <div className="mb-[25px] flex items-center gap-[10px]"><h2 className="relative w-full text-center text-[26px] font-bold leading-[36px] md:text-left md:text-[30px]">Latest Product</h2></div>
        <Slider item="basis-full sm:basis-[calc((100%-20px)/2)] md:basis-[calc((100%-40px)/3)] xl:basis-[calc((100%-80px)/5)]" gap="gap-5" dots="swiper" perSlide dotsClass="mt-10" autoplay={6000}>
          {list.map((p) => <LatestCard key={p.handle} p={p} />)}
        </Slider>
        <PoweredBy text="Powered by -" logo="https://cdn.shopify.com/extensions/01a1a167-8899-7562-96dd-b320eadb9509/easydisplay-product-showcase-596/assets/edps-logo.png" logoW={102} className="mt-5 text-[#808080]" />
      </div>
    </section>
  )
}

function ProductRow({ title, handles, tabs, all }) {
  const [tab, setTab] = useState(-1)
  const { products, byHandles, inCollection } = useStore()
  let list = tab < 0 ? byHandles(handles) : inCollection(tabs[tab][1])
  if (tab < 0 && list.length < 4) {
    const featured = products.filter((p) => p.featured && !handles.includes(p.handle))
    list = [...list, ...featured, ...products.filter((p) => !handles.includes(p.handle))].slice(0, 6)
  }
  return (
    <section className="bg-soft py-[75px]">
      <div className="container-b">
        <div className="mb-[35px] flex flex-wrap items-center justify-between gap-y-3">
          <div className="flex items-center">
            <h2 className="relative mr-[35px] text-[30px] font-semibold leading-[36px]">{title}</h2>
            {tabs && <SeeAll to={all} tall />}
          </div>
          {tabs ? (
            <div className="flex flex-wrap">
              {tabs.map(([t], i) => (
                <button key={t} onClick={() => setTab(i)} className={`tab-anim rounded-[3px] py-[10px] pl-3 font-arial text-[14px] font-semibold ${i === tabs.length - 1 ? '' : 'pr-3'} ${tab === i ? 'text-primary' : 'text-black'}`}>{t}</button>
              ))}
            </div>
          ) : <SeeAll to={all} />}
        </div>
        <Slider item={CARD4} gap="gap-[30px]" dots={false}>
          {list.map((p) => <ProductCard key={p.handle} p={p} />)}
        </Slider>
      </div>
    </section>
  )
}

function Articles() {
  return (
    <>
      <section className="pb-[100px] pt-[45px]">
        <div className="container-b">
          <h2 className="relative mb-[15px] text-[35px] font-semibold leading-[42px]">Articles &amp; Reviews</h2>
          <p className="mb-[15px]">A Gara for you to find more about all guides related to car, read, discuss &amp; share with community tips &amp; exerpeice about vehicle</p>
        </div>
      </section>
      <ArticlesFeatured />
    </>
  )
}

function Brands() {
  return (
    <section className="border-t-[0.667px] border-line pb-[150px] pt-[100px]">
      <div className="container-b">
        <div className="mb-[35px] flex items-center justify-center"><h2 className="relative w-full text-center text-[30px] font-semibold leading-[36px]">Our brands</h2></div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          {site.brands.map((b) => <div key={b.name} className="h-[151px] pt-10 leading-[32px]"><a href="#_" className="inline"><img src={cdn(b.image, 300)} alt={b.name} loading="lazy" className="inline" /></a></div>)}
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <Categories />
      <WhatsHot />
      <FeaturedMakes />
      <LatestProduct />
      <ProductRow title="Best Seller" handles={BEST} tabs={TABS} all="/collections/all" />
      <ProductRow title="Essential Items for New Car" handles={ESSENTIAL} all="/collections/all" />
      <ProductRow title="Deals of The Week" handles={DEALS} all="/collections/deals-of-the-week" />
      <Articles />
      <Brands />
      <Newsletter />
    </>
  )
}
