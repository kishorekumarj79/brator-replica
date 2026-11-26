import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Banner } from '../components/Bits'
import ProductCard from '../components/ProductCard'
import { cdn, products } from '../lib'

const BANNER = 'files/slide-04_27e6e2a2-94c8-490b-9dd6-d3308b5a9a7a.jpg'

export default function Search() {
  const [params] = useSearchParams()
  const q = (params.get('q') || '').trim()
  const [value, setValue] = useState(q)
  const nav = useNavigate()
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const results = words.length ? products.filter((p) => words.every((w) => `${p.title} ${p.type} ${p.vendor} ${p.tags.join(' ')}`.toLowerCase().includes(w))) : []

  return (
    <>
      <Banner title="Search Result" to="/search" img={cdn(BANNER, 1600)}>They say money can’t buy haboutines. But it can buy car parts.<br />And car parts make me habouty</Banner>
      <section className="pb-[30px] pt-20">
        <div className="container-b">
          {!q && (
            <form onSubmit={(e) => { e.preventDefault(); nav(`/search?q=${encodeURIComponent(value)}`) }} className="relative mx-auto mb-10 flex max-w-[640px]">
              <input type="search" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Search" aria-label="Search"
                className="h-[52px] w-full rounded-l-[4px] border-[0.667px] border-input px-5 text-[15px] outline-none" />
              <button className="h-[52px] rounded-r-[4px] border-2 border-primary bg-primary px-6 text-[16px] font-bold text-white btn-anim">Search</button>
            </form>
          )}
          {q && results.length === 0 && <p className="text-center text-[16px]">{`No results found for “${q}”. Check the spelling or use a different word or phrase.`}</p>}
          <div className="row-b gap-y-[30px]">
            {results.map((p) => <div key={p.handle} className="w-full px-3 sm:w-1/2 lg:w-1/3 xl:w-1/4"><ProductCard p={p} /></div>)}
          </div>
        </div>
      </section>
    </>
  )
}
