import { Link } from 'react-router-dom'
import { Banner } from '../components/Bits'
import { ProductSlider } from '../components/Section'
import { cdn, collections, inCollection } from '../lib'

// /collections — list of all collections (.collection-list cards)
export default function CollectionsList() {
  return (
    <>
      <Banner title="Collections" to="/collections" img={cdn('files/slide-04_27e6e2a2-94c8-490b-9dd6-d3308b5a9a7a.jpg', 1600)}>They say money can’t buy haboutines. But it can buy car parts.<br />And car parts make me habouty</Banner>
      <section className="pb-[85px] pt-[110px]">
        <div className="container-b">
          <div className="row-b">
            {collections.map((c) => (
              <div key={c.handle} className="w-full px-3 sm:w-1/2 lg:w-1/3 xl:w-1/4">
                <Link to={`/collections/${c.handle}`} className="group relative mb-[25px] block rounded-[5px] border-[0.667px] border-[#d4d4d4] p-5">
                  <img src={cdn(c.image || 'files/logo.png', 560)} alt={c.title} className="grid aspect-square w-full object-cover" />
                  <h2 className="relative mx-5 mt-[19px] flex items-center justify-center text-center text-[20px] font-medium leading-[24px]">
                    {c.title}
                    <svg viewBox="0 0 14 10" className="ml-[10px] h-[10px] w-[14px] fill-current transition-transform duration-100 group-hover:translate-x-1" aria-hidden="true"><path fillRule="evenodd" d="M8.537.808a.5.5 0 01.817-.162l4 4a.5.5 0 010 .708l-4 4a.5.5 0 11-.708-.708L11.793 5.5H1a.5.5 0 010-1h10.793L8.646 1.354a.5.5 0 01-.109-.546z" /></svg>
                  </h2>
                  <div className="h-[22px]" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
      <ProductSlider title="Deals of The Week" products={inCollection('deals-of-the-week').slice(0, 6)} all="/collections/deals-of-the-week" />
    </>
  )
}
