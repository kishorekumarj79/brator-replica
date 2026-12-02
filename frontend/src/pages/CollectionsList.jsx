import { Link } from 'react-router-dom'
import { Banner } from '../components/Bits'
import { ProductSlider } from '../components/Section'
import { useStore } from '../context/StoreContext'
import { cdn } from '../lib'

// /collections — list of all active categories & collections
export default function CollectionsList() {
  const { categories, inCollection, loading } = useStore()
  const deals = inCollection('deals-of-the-week').slice(0, 6)

  return (
    <>
      <Banner title="Collections" to="/collections" img={cdn('files/slide-04_27e6e2a2-94c8-490b-9dd6-d3308b5a9a7a.jpg', 1600)}>They say money can’t buy haboutines. But it can buy car parts.<br />And car parts make me habouty</Banner>
      <section className="pb-[85px] pt-[110px]">
        <div className="container-b">
          {loading ? (
            <p className="py-12 text-center text-[16px] text-muted">Loading categories...</p>
          ) : categories.length === 0 ? (
            <p className="py-12 text-center text-[16px] text-muted">No active categories found.</p>
          ) : (
            <div className="row-b">
              {categories.map((c) => (
                <div key={c._id || c.slug} className="w-full px-3 sm:w-1/2 lg:w-1/3 xl:w-1/4">
                  <Link to={`/collections/types?q=${encodeURIComponent(c.name)}`} className="group relative mb-[25px] block rounded-[5px] border-[0.667px] border-[#d4d4d4] p-5">
                    <img src={cdn(c.image || 'files/logo.png', 560)} alt={c.name} className="grid aspect-square w-full object-contain" />
                    <h2 className="relative mx-5 mt-[19px] flex items-center justify-center text-center text-[20px] font-medium leading-[24px]">
                      {c.name}
                      <svg viewBox="0 0 14 10" className="ml-[10px] h-[10px] w-[14px] fill-current transition-transform duration-100 group-hover:translate-x-1" aria-hidden="true"><path fillRule="evenodd" d="M8.537.808a.5.5 0 01.817-.162l4 4a.5.5 0 010 .708l-4 4a.5.5 0 11-.708-.708L11.793 5.5H1a.5.5 0 010-1h10.793L8.646 1.354a.5.5 0 01-.109-.546z" /></svg>
                    </h2>
                    <div className="mt-1 text-center text-[12px] text-muted">{c.productCount ?? 0} product{(c.productCount ?? 0) === 1 ? '' : 's'}</div>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      {deals.length > 0 && <ProductSlider title="Deals of The Week" products={deals} all="/collections/deals-of-the-week" />}
    </>
  )
}
