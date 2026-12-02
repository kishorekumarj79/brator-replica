import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import Slider from './Slider'
import ProductCard, { RecentCard, getRecent } from './ProductCard'
import { useStore } from '../context/StoreContext'
import { ChevronRight } from './Bits'

export const CARD4 = 'basis-full sm:basis-[calc((100%-30px)/2)] lg:basis-[calc((100%-60px)/3)] xl:basis-[calc((100%-90px)/4)]'

export function SeeAll({ to, tall }) {
  return (
    <Link to={to} className={`flex min-w-[101px] ${tall ? 'h-[36px]' : ''} items-center justify-start text-[14px] leading-[21.994px] text-body hover:text-primary md:justify-end`}>
      See All Product<ChevronRight className="relative top-[2px] ml-[10px] text-[16px]" />
    </Link>
  )
}

// .plan-pixel-area: the 1px rule the theme puts between sections
export const Rule = ({ className = '' }) => <div className={`h-px bg-line ${className}`} />

// .brator-deal-product-slider (Recently Viewed / Deals of The Week / Related)
export function ProductSlider({ title, products, all = '/collections/all', grey = false, Card = ProductCard }) {
  return (
    <section className={`py-[75px] ${grey ? 'bg-soft' : 'bg-white'}`}>
      <div className="container-b">
        <div className="mb-[35px] flex items-center justify-between">
          <h2 className="relative mr-[35px] text-[30px] font-semibold leading-[36px]">{title}</h2>
          <SeeAll to={all} />
        </div>
        <Slider item={CARD4} gap="gap-[30px]" dots={false}>
          {products.map((p) => <Card key={p.handle} p={p} />)}
        </Slider>
      </div>
    </section>
  )
}

// .brator-recent-view: hidden until a product page has been opened, then lists those products (oldest first)
export function RecentlyViewed({ title }) {
  const { byHandles } = useStore()
  const list = useMemo(() => byHandles(getRecent()), [byHandles])
  if (!list.length) return null
  return <ProductSlider title={title} products={list} Card={RecentCard} />
}
