import { Children, useEffect, useRef, useState } from 'react'

// Scroll-snap carousel standing in for the theme's Splide / Swiper sliders.
// dots: 'splide' (grey pill with 10px dots), 'swiper' (12px outlined dots), or false.
// perSlide: one dot per slide position (Swiper) instead of one per page (Splide).
export default function Slider({ children, item = 'basis-full', gap = 'gap-[30px]', dots = 'splide', perSlide = false, autoplay = 0, className = '', dotsClass = 'mt-[26px]' }) {
  const ref = useRef(null)
  const [page, setPage] = useState(0)
  const [pages, setPages] = useState(1)
  const stride = useRef(0)

  const count = Children.count(children)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const kids = el.children
      const s = kids.length > 1 ? kids[1].offsetLeft - kids[0].offsetLeft : el.clientWidth
      stride.current = perSlide ? s : el.clientWidth || 1
      const n = perSlide ? Math.round((el.scrollWidth - el.clientWidth) / (s || 1)) + 1 : Math.ceil(el.scrollWidth / (el.clientWidth || 1) - 0.05)
      setPages(Math.max(1, n))
      setPage(Math.round(el.scrollLeft / (stride.current || 1)))
    }
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => { el.removeEventListener('scroll', measure); window.removeEventListener('resize', measure) }
  }, [perSlide, count])

  useEffect(() => {
    if (!autoplay || pages < 2) return
    const t = setInterval(() => {
      const el = ref.current
      const next = (Math.round(el.scrollLeft / stride.current) + 1) % pages
      el.scrollTo({ left: next * stride.current, behavior: 'smooth' })
    }, autoplay)
    return () => clearInterval(t)
  }, [autoplay, pages])

  const go = (i) => ref.current.scrollTo({ left: i * stride.current, behavior: 'smooth' })

  return (
    <div className={`relative ${className}`}>
      <div ref={ref} className={`no-scrollbar flex snap-x snap-mandatory overflow-x-auto ${gap}`}>
        {Children.map(children, (c) => <div className={`shrink-0 snap-start ${item}`}>{c}</div>)}
      </div>
      {dots === 'splide' && pages > 1 && (
        <ul className={`absolute inset-x-0 top-full flex items-center justify-center ${dotsClass}`}>
          {Array.from({ length: pages }, (_, i) => (
            <li key={i} className={`flex h-[24px] items-center justify-center bg-[#ececf2] ${i === 0 ? 'rounded-l-[5px] pl-[3px]' : ''} ${i === pages - 1 ? 'rounded-r-[5px] pr-[3px]' : ''}`}>
              <button onClick={() => go(i)} aria-label={`Go to page ${i + 1}`} className={`m-[3px] h-[10px] w-[10px] rounded-full opacity-70 ${i === page ? 'bg-primary' : 'bg-[#cccccc]'}`} />
            </li>
          ))}
        </ul>
      )}
      {dots === 'swiper' && pages > 1 && (
        <div className={`flex justify-center ${dotsClass}`}>
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} onClick={() => go(i)} aria-label={`Go to page ${i + 1}`} className={`h-3 w-3 rounded-full border-[0.667px] border-[#dcc7bb] ${i === page ? 'bg-primary' : ''}`} />
          ))}
        </div>
      )}
    </div>
  )
}
