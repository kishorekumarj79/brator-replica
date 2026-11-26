import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Banner, ChevronRight } from '../components/Bits'
import { ProductSlider } from '../components/Section'
import Slider from '../components/Slider'
import { cdn, inCollection } from '../lib'

const CATS = [['Auto Parts', '07'], ['Car Care', '10'], ['Custom Wheels', '09'], ['Wheels And Tires', '08'], ['Wipers and Washers', '17'], ['Tools And Supplies', '12'], ['Performances', '18'], ['Interiors', '13'], ['Exteriors', '14'], ['Fluids And Chemicals', '11'], ['Exhaust System', '15']]
const MAKES = ['Jeep', 'Accura', 'Chevy', 'Ford', 'Dodge', 'Ram', 'Toyota', 'Honda', 'Nissan', 'Porsche', 'Accura', 'Chevy']
const BRAND_COLS = [['17', '18'], ['08', '10'], ['11', '12'], ['15', '16'], ['14', '13'], ['09', '07']]
const TEXT = "Nothing can dramatically affect a vehicle's appearance and performance as much as a set of customwheels and performance tires. Most cars and trucks are available with just a few optionalwheel choices, so if you drive a popular model you probably see the mirror image of your ride everywhere you go. Customwheels will give your car or truck a unique, distinctive look that will make it stand out from the rolling masses, especially if you opt for larger diameter rims. Factory tires are designed for the  driver, but that's not you, and if you want more traction and better looks, on the street or in the dirt, we can set you up with the rubber that will do the job and go perfectly with yourwheels.If you're ready to transform your ride, you won't find a better selection of customwheels anywhere. We have everything from one-piece castwheels to high-tech multi-piecewheels in styles to suit every taste, in sizes for every application, and at prices for every wallet"

export function MakesList({ makes, visible = 10, href = '#_' }) {
  const [more, setMore] = useState(false)
  return (
    <>
      <div className="flex flex-wrap items-start justify-start gap-[15px]">
        {makes.map((m, i) => (
          <div key={i} className={`group w-full rounded-[3px] border-[0.667px] border-[#d3d3d3] bg-white px-[15px] py-[10px] hover:border-primary sm:w-[calc(50%-15px)] lg:w-[calc(20%-15px)] ${i >= visible && !more ? 'hidden' : ''}`}>
            <a href={href} className="hk flex items-center justify-between text-[16px] leading-[16px] text-black group-hover:underline"><span className="leading-[32px]">{m}</span><ChevronRight className="text-[20px]" /></a>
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
    </>
  )
}

export default function Categories() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Banner title="About Brator" img={cdn('files/slide-04_27e6e2a2-94c8-490b-9dd6-d3308b5a9a7a.jpg', 1600)}>They say money can’t buy haboutines. But it can buy car parts.<br />And car parts make me habouty</Banner>

      <section className="pb-[75px] pt-[75px]">
        <div className="container-b">
          <div className="mb-[35px] flex items-center justify-between"><h2 className="relative w-full text-left text-[30px] font-semibold leading-[36px]">Shop by Categories</h2></div>
          <Slider item="basis-full sm:basis-[calc((100%-30px)/2)] md:basis-[calc((100%-90px)/4)] xl:basis-[186px]">
            {CATS.map(([name, img]) => {
              const to = `/collections/types?q=${encodeURIComponent(name)}`
              return (
                <div key={name} className="relative flex h-[231px] flex-col rounded-[5px] bg-[#f5f5fa] px-[17px] pb-[25px] pt-[60px] text-center">
                  <div className="mb-[30px] flex h-[60px] items-center justify-center"><Link to={to} className="grid"><img src={cdn(`files/categories-${img}.png`, 300)} alt={name} loading="lazy" className="max-h-[150px] max-w-[150px]" /></Link></div>
                  <div className="flex justify-center"><Link to={to} className="hk text-[14px] font-bold leading-[23.996px]">{name}</Link></div>
                  <div className="mt-[11px] flex justify-center">
                    <a href="#_" className="relative mr-[2px] text-[12px] leading-[14px] text-body after:content-[',']">Mesh</a>
                    <a href="#_" className="relative text-[12px] leading-[14px] text-body">Billet</a>
                  </div>
                </div>
              )
            })}
          </Slider>
        </div>
      </section>

      <section>
        <div className="container-b">
          <div className="mb-[35px] flex items-center justify-between"><h2 className="relative mr-[35px] text-[30px] font-semibold leading-[36px]">Featured Makes</h2></div>
          <MakesList makes={MAKES} />
        </div>
      </section>

      {/* .brator-brand-slider.design-two */}
      <section className="pt-[70px]">
        <div className="container-b">
          <div className="mb-[45px] flex items-center justify-between"><h2 className="relative mr-[35px] text-[30px] font-semibold leading-[36px]">Featured Brands</h2></div>
          <div className="grid grid-cols-2 gap-x-[90px] sm:grid-cols-3 lg:grid-cols-6">
            {BRAND_COLS.map((col) => (
              <div key={col.join()}>
                {col.map((n) => <a key={n} href="#_" className="mb-[50px] flex h-[100px] w-full max-w-[141px] items-center justify-center"><img src={cdn(`files/brand-${n}.png`, 300)} alt="" loading="lazy" /></a>)}
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProductSlider title="Deals of The Week" products={inCollection('deals-of-the-week').slice(0, 6)} all="/collections/deals-of-the-week" />

      {/* .brator-more-text-area.design-one */}
      <section className="mt-[50px] bg-soft py-[100px]">
        <div className="container-b">
          <div>
            <p className="mb-[15px] text-[16px] leading-[30px]">{TEXT}</p>
            {open && <p className="mb-[15px] text-[16px] leading-[30px]">{TEXT}</p>}
          </div>
          <div className="mt-[45px] flex items-center justify-start">
            <button onClick={() => setOpen(!open)} className="flex items-center justify-start font-sans text-[14px] font-bold uppercase leading-[32px]">
              <span>{open ? 'View Less' : 'VIEW MORE'}</span>
              <svg viewBox="0 0 16 16" className={`ml-[7px] h-4 w-4 fill-black transition ${open ? 'rotate-180' : ''}`}><path fillRule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z" /></svg>
            </button>
          </div>
        </div>
      </section>
    </>
  )
}
