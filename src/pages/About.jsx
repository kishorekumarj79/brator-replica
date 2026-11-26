import { Banner, ChevronLeft, ChevronRight } from '../components/Bits'
import { Stars } from '../components/ProductCard'
import { Rule } from '../components/Section'
import Slider from '../components/Slider'
import Icon from '../components/Icon'
import { cdn } from '../lib'

const STATS = [['1.7', 'M+', 'Stock Keeping Unitson Worldwide'], ['300', 'K+', 'Orders Served Success'], ['9', 'K+', 'Satisfied Customers on40 Countries']]
const FEATURES = [
  ['icon-5.png', 'Affordable Prices & Promotions', 'We aim to provide the highest quality products at the lowest prices possibleand much prmotions'],
  ['icon-6.png', 'logo Guarantee Original at Products', 'We just sell only original products,authorized by top brands with over70K products in storage'],
  ['icon-7.png', 'How to Video Guide & Articles', 'Get insider knowledge through our free articles, shopping guides & videos'],
  ['icon-8.png', '4.9/5 Trustscore onTrustpilot', 'We got rated “Excellent” on Trustpiloby over 25K customers'],
]
const REVIEWS = [['I found  it!', 'auth-04.jpg', 'Eddie Bower', 'Creative UX at'], ['Wolrd of car spares', 'auth-02.jpg', 'New march', 'Creative Dev at']]
const PARTNERS = ['07', '08', '16', '15', '10', '13', '11', '18', '09', '12', '17', '14']
const TEAM = [['CEO founder', 'Bobby Mathew', 'team-03.jpg'], ['CTO', 'Roberto Firmino', 'team-05.jpg'], ['Marketing Specialist', 'Melisa Nguyen', 'team-02.jpg'], ['sale director', 'Paoblo Dybala', 'team-01.jpg'], ['head of crm', 'Kate Lawrence', 'team-04.jpg']]
const f = (name) => `files/${name}`

function Header({ title, link, linkLeft }) {
  return (
    <div className={`mb-[35px] flex items-center ${linkLeft ? 'justify-start' : 'justify-between'}`}>
      <h2 className={`relative text-[30px] font-semibold leading-[36px] ${linkLeft ? 'mr-[35px]' : 'flex-1'}`}>{title}</h2>
      {link && <a href="/collections/all" className={`flex min-w-[101px] items-center justify-end text-[14px] leading-[21.994px] text-body hover:text-primary ${linkLeft ? 'ml-5' : ''}`}>shop now<ChevronRight className="relative top-[2px] ml-[10px] text-[16px]" /></a>}
    </div>
  )
}

export default function About() {
  return (
    <>
      <Banner title="About Brator" img={cdn(f('slide-05.jpg'), 1600)}>They say money can’t buy haboutines. But it can buy car parts.<br />And car parts make me habouty</Banner>

      {/* .brator-our-story */}
      <section className="pb-[90px] pt-[90px]">
        <div className="container-b">
          <h2 className="relative mb-[35px] text-[30px] font-semibold leading-[36px]">Our Story</h2>
          <div className="row-b">
            <div className="w-full px-3 lg:w-1/2">
              <p className="mb-[15px] text-[16px] leading-[28px]">
                Brator.com is a technology-driven eCommerce company improving the way drivers shop for the parts they need. After being in business for over 20 years, we’ve focused and streamlined our efforts to build a seamless factory-to-consumer online shopping experience.<br /><br />
                We are dedicated to creating the best customer experience possible, utilizing world-class design principles and the latest technologies to deliver a fast, easy-to-use, and mobile-intuitive website. And with our company-owned national DC network, we bring the very best brands and manufacturers directly to consumer hands, cutting out all the brick-and-mortar supply chain costs to provide quality parts at a discount for our loyal customers.<br /><br />
                With brand and factory-direct self-distribution, we offer a wide selection of new, quality auto parts for car repair, maintenance, and collision as well as accessories, and our catalog includes over 1 million products—all at extremely competitive prices. Paired with our vehicle selector, fast shipping, and satisfaction guarantee, we’re able to ensure that drivers can get what they need, when they need it.
              </p>
            </div>
            <div className="w-full px-3 lg:w-1/2">
              {STATS.map(([n, unit, text], i) => (
                <div key={text} className={`flex items-center justify-start ${i === 0 ? 'pb-10' : 'py-10'} ${i < 2 ? 'border-b-[0.667px] border-line' : ''}`}>
                  <div className="w-[150px] shrink-0"><img src={cdn(f('count-hub.png'), 60)} alt="" width="25" height="26" className="inline" /></div>
                  <div className="flex h-[70px] items-center justify-start">
                    <p className="m-0 whitespace-nowrap text-[60px] font-bold leading-[32px] text-black"><span>{n}</span><strong className="font-bold">{unit}</strong></p>
                    <p className="m-0 ml-[50px] text-[20px] leading-[28px] text-muted">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <Rule />

      {/* .brator-our-features-area.design-two */}
      <section className="pb-[92px] pt-[90px]">
        <div className="container-b">
          <div className="mb-[70px] flex items-center justify-between"><h2 className="relative mr-[35px] text-[30px] font-semibold leading-[36px]">Why Customers Choose Brator</h2></div>
          <div className="row-b gap-y-10">
            {FEATURES.map(([img, title, text]) => (
              <div key={title} className="w-full px-3 sm:w-1/2 lg:w-1/4">
                <a href="#_" className="inline-block">
                  <div className="relative mb-[50px] flex h-[70px] w-[100px] items-center justify-center after:absolute after:left-0 after:top-0 after:block after:h-full after:w-full after:skew-y-[340deg] after:bg-[#fff5f3]">
                    <img src={cdn(f(img), 64)} alt="" width="32" height="32" className="relative z-[1]" />
                  </div>
                  <h5 className="relative mb-5 text-[20px] font-semibold leading-[30px]">{title}</h5>
                  <p className="m-0 text-[15px] leading-[25.995px]">{text}</p>
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Rule />

      {/* .brator-client-review-area */}
      <section className="pt-[100px]">
        <div className="container-b">
          <Header title="9K+ Customers Love Brator" />
          <Slider item="basis-full lg:basis-[calc((100%-74px)/2)]" gap="gap-[74px]" dots={false}>
            {[...REVIEWS, ...REVIEWS].map(([title, img, name, role], i) => (
              <div key={i}>
                <div className="relative mb-[50px] rounded-[8px] bg-soft p-[50px]">
                  <h3 className="relative -top-[7px] mb-[15px] text-[20px] font-semibold leading-[24px]">{title}</h3>
                  <div className="mb-[35px]"><Stars rating={5} /></div>
                  <p className="m-0 text-[15px] leading-[28px]">Compared to other services and sites out there, its definitely the best. Clearly a great service, cutting edge and ahead of its time</p>
                </div>
                <div className="relative z-[1] flex w-full items-start justify-start bg-white">
                  <div className="mr-[15px] max-w-[100px] pl-[30px]"><img src={cdn(f(img), 140)} alt={name} width="70" height="70" className="inline" /></div>
                  <div>
                    <span className="text-[16px] leading-[32px]">{name}</span>
                    <p className="m-0 flex flex-wrap items-center justify-start text-[14px] leading-[17px]">{role}<a href="https://www.carepair.co.uk/" target="_blank" rel="noreferrer" className="ml-[5px] block leading-[32px] text-[#0099cc]">Carepair</a></p>
                  </div>
                </div>
              </div>
            ))}
          </Slider>
        </div>
      </section>

      {/* .brator-brand-item-area (Our Partners) */}
      <section className="pb-[50px] pt-[100px]">
        <div className="container-b">
          <Header title="Our Partners" link />
          <div className="row-b">
            {PARTNERS.map((n) => <div key={n} className="h-[151px] w-1/2 px-3 pt-10 leading-[32px] sm:w-1/3 lg:w-1/6"><a href="#_" className="inline"><img src={cdn(f(`brand-${n}.png`), 300)} alt="" className="inline" /></a></div>)}
          </div>
        </div>
      </section>
      <Rule />

      {/* .brator-team-slider */}
      <section className="pb-[91px] pt-[90px]">
        <div className="container-b">
          <TeamSlider />
        </div>
      </section>
    </>
  )
}

function TeamSlider() {
  const scroll = (d) => { const el = document.getElementById('team-strip'); el.scrollBy({ left: d * (el.firstChild.offsetWidth + 30), behavior: 'smooth' }) }
  return (
    <>
      <div className="relative">
        <Header title="Our Leadership" link linkLeft />
        <div className="absolute right-[9px] top-2 flex gap-2">
          <button onClick={() => scroll(-1)} aria-label="Previous" className="flex h-[27px] w-[27px] items-center justify-center rounded-[4px] bg-[#f0f0f0] arrow-anim"><ChevronLeft className="text-[12px]" /></button>
          <button onClick={() => scroll(1)} aria-label="Next" className="flex h-[27px] w-[27px] items-center justify-center rounded-[4px] bg-[#f0f0f0] arrow-anim"><ChevronRight className="text-[12px]" /></button>
        </div>
      </div>
      <div id="team-strip" className="no-scrollbar flex snap-x gap-[30px] overflow-x-auto">
        {TEAM.map(([role, name, img]) => (
          <div key={name} className="relative mb-px w-full shrink-0 snap-start rounded-[5px] border-[0.667px] border-[#d3d3d3] bg-white px-5 pb-[25px] pt-5 sm:w-[calc((100%-30px)/2)] lg:w-[calc((100%-60px)/3)] xl:w-[calc((100%-90px)/4)]">
            <img src={cdn(f(img), 520)} alt={name} className="inline aspect-square w-full object-cover" />
            <h6 className="mt-[11px] text-[12px] font-normal uppercase leading-[14.4px] text-body">{role}</h6>
            <h4 className="mb-[29px] mt-[5px] text-[20px] font-semibold leading-[24px]">{name}</h4>
            <div className="mb-5"><p className="mb-[15px]">Angel Investor of Envato, Top 5 Fobes Businessman 2005</p></div>
            <div className="flex items-center justify-start gap-[10px]">
              {['twitter', 'facebook', 'youtube', 'instagram'].map((s) => (
                <a key={s} href="#_" aria-label={s} className="flex h-[35px] w-[35px] items-center justify-center rounded-full border-[0.667px] border-[#d3d3d3] text-[14px] text-black hover:border-primary hover:bg-primary hover:text-white"><Icon name={s} /></a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
