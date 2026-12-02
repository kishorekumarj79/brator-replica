import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getArticle, Sidebar, TagDate, ByComments, articleUrl } from '../components/Blog'
import { ChevronLeft, ChevronRight } from '../components/Bits'
import ProductCard from '../components/ProductCard'
import { useStore } from '../context/StoreContext'
import { cdn } from '../lib'
import NotFound from './NotFound'

const field = 'mb-[15px] w-full rounded-[4px] border-[0.667px] border-input bg-white px-[17px] py-3 text-[15px] text-black outline-none placeholder:text-muted'
const Arrow = ({ flip }) => (
  <svg viewBox="0 0 16 16" className={`h-[65px] w-[65px] shrink-0 fill-[#cccccc] transition group-hover:fill-one ${flip ? 'rotate-180' : ''}`}><path fillRule="evenodd" d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8z" /></svg>
)

export default function Article() {
  const { handle } = useParams()
  const { inCollection } = useStore()
  const a = getArticle(handle)
  const strip = useRef(null)
  const [posted, setPosted] = useState(false)
  if (!a) return <NotFound />
  const prev = a.prev && getArticle(a.prev)
  const next = a.next && getArticle(a.next)
  const scroll = (d) => { const el = strip.current; el.scrollBy({ left: d * (el.firstChild.offsetWidth + 30), behavior: 'smooth' }) }
  const avatar = a.authorImg.startsWith('//') ? `https:${a.authorImg}` : cdn(a.authorImg, 160)

  return (
    <section className="pb-[100px] pt-[70px]">
      <div className="container-b">
        <div className="row-b">
          <div className="w-full px-3 lg:w-3/4">
            <article className="max-w-[896px]">
              <h2 className="relative text-[32px] font-bold leading-[40px] md:text-[48px] md:leading-[57.6px]">{a.title}</h2>
              <div className="mt-5 flex flex-wrap items-center justify-between">
                <div className="mb-[5px]"><TagDate a={a} lh="leading-[20px]" /></div>
                <ByComments a={a} />
              </div>
              <div className="mt-[10px] border-t-[0.667px] border-line pt-[50px]"><img src={cdn(a.image, 1800)} alt={a.title} className="grid w-full" /></div>
              <div className="post-body mt-[60px] flow-root" dangerouslySetInnerHTML={{ __html: a.content_html }} />

              {/* Deals of The Weeks */}
              <div className="mt-[50px]">
                <div className="relative mb-[35px] flex items-center justify-between">
                  <h2 className="relative mr-[35px] text-[30px] font-semibold leading-[36px]">Deals of The Weeks</h2>
                  <div className="flex gap-2">
                    <button onClick={() => scroll(-1)} aria-label="Previous" className="flex h-[27px] w-[27px] items-center justify-center rounded-[4px] bg-[#f0f0f0] arrow-anim"><ChevronLeft className="text-[12px]" /></button>
                    <button onClick={() => scroll(1)} aria-label="Next" className="flex h-[27px] w-[27px] items-center justify-center rounded-[4px] bg-[#f0f0f0] arrow-anim"><ChevronRight className="text-[12px]" /></button>
                  </div>
                </div>
                <div ref={strip} className="no-scrollbar flex snap-x gap-[30px] overflow-x-auto">
                  {inCollection('deals-of-the-week').map((p) => <div key={p.handle} className="w-full shrink-0 snap-start sm:w-[calc((100%-30px)/2)] md:w-[calc((100%-60px)/3)]"><ProductCard p={p} /></div>)}
                </div>
              </div>
            </article>

            <div className="mb-[50px] mt-[50px] flex items-center justify-between">
              <div className="flex flex-wrap items-center justify-start">
                {a.tags.map((t) => <Link key={t} to={`/blogs/news/tagged/${t.toLowerCase()}`} className="mb-[5px] mr-[5px] block rounded-[5px] bg-soft px-[10px] py-[5px] text-[13px] leading-[15px] text-body hover:bg-one hover:text-white">{t}</Link>)}
              </div>
            </div>

            <div className="mb-20 flex items-start justify-start rounded-[8px] bg-soft p-[30px] md:p-[50px]">
              <img src={avatar} alt={a.author} width="80" height="80" className="mr-[35px] h-20 w-20 shrink-0 rounded-full" />
              <div>
                <h6 className="relative mb-[10px] text-[20px] font-semibold leading-[24px]">{a.author}</h6>
                <p className="m-0 text-[15px] leading-[26px]">{a.authorBio}</p>
              </div>
            </div>

            <div className="mb-[50px] flex flex-wrap items-start justify-between border-y-[0.667px] border-line py-[60px] md:flex-nowrap">
              <div className="mb-5 w-full md:mb-0">
                {prev && <Link to={articleUrl(prev)} className="group flex items-start justify-start"><Arrow flip /><span className="ml-[30px]"><b className="block w-full text-[12px] font-normal uppercase leading-[32px] text-body">previous</b><i className="text-[18px] font-semibold not-italic leading-[32px] text-black md:text-[24px]">{prev.title}</i></span></Link>}
              </div>
              <div className="w-full">
                {next && <Link to={articleUrl(next)} className="group float-right flex items-start justify-start"><span className="mr-[30px] text-right"><b className="block w-full text-[12px] font-normal uppercase leading-[32px] text-body">next</b><i className="text-[18px] font-semibold not-italic leading-[32px] text-black md:text-[24px]">{next.title}</i></span><Arrow /></Link>}
              </div>
            </div>

            <h2 className="relative mb-10 text-[30px] font-bold leading-[36px]">Leave a comment</h2>
            {posted ? <p className="text-[16px] text-black">Your comment was submitted.</p> : (
              <form onSubmit={(e) => { e.preventDefault(); setPosted(true) }}>
                <textarea name="comment[body]" required placeholder="Comment" aria-label="Comment" className={`${field} h-[150px] resize-y font-sans leading-[27.855px]`} />
                <div className="flex h-[60px] gap-[15px]">
                  <input name="comment[author]" required placeholder="Name" aria-label="Name" className={`${field} h-[45px] font-arial leading-[45px]`} />
                  <input type="email" name="comment[email]" required placeholder="Email" aria-label="Email" className={`${field} h-[45px] font-arial leading-[45px]`} />
                </div>
                <input type="submit" value="Post comment" className="mt-[15px] inline-block h-[52px] w-[200px] cursor-pointer rounded-[4px] border-2 border-primary bg-primary px-5 py-[15px] font-arial text-[16px] font-bold capitalize leading-[16px] text-white btn-anim" />
              </form>
            )}
          </div>
          <div className="mt-10 w-full px-3 lg:mt-0 lg:w-1/4"><Sidebar search={false} newsletter /></div>
        </div>
      </div>
    </section>
  )
}
