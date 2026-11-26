import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import articles from '../data/articles.json'
import Icon from './Icon'
import { BlogMeta } from './Bits'
import { cdn } from '../lib'

export const TAGS = ['Aradar', 'hook', 'offers', 'parts', 'RV']
export const articleUrl = (a) => `/blogs/news/${a.handle}`
export const getArticle = (h) => articles.find((a) => a.handle === h)
const short = (t, n) => (t.length > n ? t.slice(0, n) + '...' : t)

// "By <author>   <n> Comments" (list + article header variant)
export function ByComments({ a }) {
  return <BlogMeta a={a} date={false} extra={<Link to={articleUrl(a)} className="flex items-center text-[13px] leading-[30.004px] text-muted"><svg viewBox="0 0 16 16" className="mr-[15px] h-[17px] w-[17px] fill-[#999999]"><path d="M14 1a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-2.5a2 2 0 0 0-1.6.8L8 14.333 6.1 11.8a2 2 0 0 0-1.6-.8H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h12zM2 0a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2.5a1 1 0 0 1 .8.4l1.9 2.533a1 1 0 0 0 1.6 0l1.9-2.533a1 1 0 0 1 .8-.4H14a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2z" /></svg><span className="leading-[32px]">{a.comments}</span></Link>} />
}

export function TagDate({ a, lh = 'leading-[30.004px]' }) {
  return (
    <div className="flex items-center justify-start">
      <Link to={`/blogs/news/tagged/${a.tag.toLowerCase()}`} className={`text-[13px] capitalize ${lh} text-black hover:text-primary`}>{a.tag}</Link>
      <time className={`ml-3 border-l-[0.667px] border-line pl-3 text-[13px] ${lh} text-body`}>{a.date}</time>
    </div>
  )
}

// .brator-blog-listing-single-item-area.list-type-one (380px image, used on /blogs/news)
export function PostRow({ a }) {
  return (
    <div className="mb-[30px] border-b-[0.667px] border-line pb-[30px]">
      <div className="flex flex-col items-stretch justify-start gap-5 md:flex-row md:gap-0">
        <Link to={articleUrl(a)} className="grid shrink-0"><img src={cdn(a.thumb || a.image, 760)} alt={a.title} className="h-[250px] w-full rounded-[4px] object-cover md:w-[380px]" /></Link>
        <div className="flex flex-col md:ml-[30px]">
          <div className="mt-[3px]"><TagDate a={a} /></div>
          <Link to={articleUrl(a)} className="hk mt-[5px] text-[24px] font-semibold leading-[32px]">{a.title}</Link>
          <p className="mb-[15px] mt-[15px] leading-[23.996px]">{a.excerptList}</p>
          <div className="mt-auto"><ByComments a={a} /></div>
        </div>
      </div>
    </div>
  )
}

export function Sidebar({ search = true, newsletter = false }) {
  const [q, setQ] = useState('')
  const nav = useNavigate()
  const latest = articles.slice(0, 5)
  return (
    <aside>
      {search && (
        <div className="mb-[50px]">
          <h2 className="relative mb-[25px] text-[24px] font-semibold leading-[25.992px]">Search</h2>
          <form onSubmit={(e) => { e.preventDefault(); nav(`/search?q=${encodeURIComponent(q)}&type=article`) }} className="relative">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search the blog" className="h-[51px] w-full border-b-[0.667px] border-line bg-white pr-10 font-arial text-[14px] leading-[50px] text-black outline-none placeholder:text-muted" />
            <button aria-label="Search" className="absolute right-0 top-0 flex h-[51px] w-10 items-center justify-center px-[6px] py-px text-black"><Icon name="searchIcon" className="text-[16px]" /></button>
          </form>
        </div>
      )}
      <div className="mb-[50px]">
        <h2 className="relative mb-[25px] text-[24px] font-semibold leading-[25.992px]">Categories</h2>
        <ul>
          {TAGS.map((t) => (
            <li key={t} className="flex justify-between border-b-[0.667px] border-line py-[10px] text-[16px] capitalize leading-[28.8px] text-body">
              <Link to={`/blogs/news/tagged/${t.toLowerCase()}`} className="relative w-full leading-[28.8px] text-body hover:text-primary">{t}</Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="mb-[50px]">
        <h2 className="relative mb-[25px] text-[24px] font-semibold leading-[25.992px]">Latest Post</h2>
        {latest.map((a) => (
          <div key={a.handle} className="mb-5 border-b-[0.667px] border-line pb-5">
            <div className="flex items-stretch justify-start">
              <Link to={articleUrl(a)} className="grid shrink-0"><img src={cdn(a.thumb || a.image, 220)} alt={a.title} className="h-[72px] w-[110px] rounded-[4px] object-cover" /></Link>
              <div className="ml-5 flex flex-col">
                <Link to={articleUrl(a)} className="text-[16px] font-semibold leading-[22px] hover:text-primary">{a.title}</Link>
                <p className="mt-[10px] text-[13px] leading-[22.282px]">{short(a.excerptList, 47)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      {newsletter && (
        <div className="rounded-[10px] bg-soft px-[35px] py-[45px]">
          <h2 className="relative mb-[15px] text-[24px] font-semibold leading-[25.992px]">Newsletter</h2>
          <p className="m-0 text-[15px] leading-[28px] text-muted">Register now to get latest updates on promotions &amp; coupons.</p>
          <form onSubmit={(e) => e.preventDefault()} className="mt-[25px]">
            <input type="email" required placeholder="Your email address" aria-label="Email" className="field-b block" />
            <button className="mt-[15px] inline-block h-[52px] w-full rounded-[4px] border-2 border-primary bg-primary px-5 py-[15px] text-[16px] font-bold capitalize leading-[16px] text-white btn-anim">Subscribe</button>
          </form>
        </div>
      )}
    </aside>
  )
}

// Featured block (big article + 3 rows) used on the home page and /blogs/news?view=grid
export function ArticlesFeatured() {
  const main = getArticle('can-you-handle-one-in-your-ride')
  const list = ['best-car-wraps-review-buying-guide-in-2022', 'best-car-wraps-review-buying-guide-in-2021', 'the-most-reliable-rv-batteries-you-ll-want'].map(getArticle)
  return (
    <section className="pb-[120px]">
      <div className="container-b">
        <div className="row-b items-stretch">
          <div className="mb-10 w-full px-3 lg:mb-0 lg:w-1/2 lg:border-r-[0.667px] lg:border-line lg:pr-[52px]">
            <Link to={articleUrl(main)} className="grid"><img src={cdn(main.image, 1200)} alt={main.title} className="aspect-[596/392] w-full rounded-[4px] object-cover" /></Link>
            <Link to={articleUrl(main)} className="hk mt-5 text-[24px] font-semibold leading-[32px]">{main.title}</Link>
            <p className="mb-[15px] mt-[15px] leading-[23.996px]">{main.excerpt}</p>
            <BlogMeta a={main} />
          </div>
          <div className="w-full px-3 lg:w-1/2 lg:pl-[52px]">
            {list.map((a) => (
              <div key={a.handle} className="mb-[30px] border-b-[0.667px] border-line pb-[30px] last:mb-0 last:border-0 last:pb-0">
                <div className="flex items-stretch justify-start">
                  <Link to={articleUrl(a)} className="grid shrink-0"><img src={cdn(a.thumb, 400)} alt={a.title} className="h-[132px] w-[200px] rounded-[4px] object-cover" /></Link>
                  <div className="ml-[30px] flex flex-col">
                    <Link to={articleUrl(a)} className="hk text-[24px] font-semibold leading-[32px]">{a.title}</Link>
                    <p className="mb-[15px] mt-[15px] leading-[23.996px]">{a.excerpt}</p>
                    <BlogMeta a={a} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export { articles }
