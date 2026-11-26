import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { articles, PostRow, Sidebar, ArticlesFeatured, articleUrl } from '../components/Blog'
import { BlogMeta } from '../components/Bits'
import { Rule } from '../components/Section'
import { cdn } from '../lib'

const PER_PAGE = 5
const SLIDES = [['files/slider-01.jpg', 'best-socket-sets-in-2021'], ['files/saddle-room.jpg', 'best-all-season-tires']]

// .brator-banner-area.design-one slider at the top of /blogs/news
function BlogBanner() {
  const [i, setI] = useState(0)
  const [img, handle] = SLIDES[i]
  const go = (d) => setI((i + d + SLIDES.length) % SLIDES.length)
  return (
    <section className="pt-[30px]">
      <div className="container-b">
        <div className="relative overflow-hidden rounded-[15px] bg-cover bg-center p-[50px] md:p-[100px] xl:pb-[35px] xl:pl-[175px] xl:pr-[85px] xl:pt-[300px]" style={{ backgroundImage: `url(${cdn(img, 1600)})` }}>
          <div className="relative z-[1] max-w-[665px]">
            <h2 className="mb-5 text-[24px] leading-[30px]"><Link to={`/blogs/news/${handle}`} className="font-semibold text-white">Which countries use vehicles with a right-hand steering wheel, do you know?</Link></h2>
            <p className="mb-[15px] leading-[23.996px] text-white xl:text-muted">Contrary to popular belief, Lorem Ipsum is not simply random text lorem imspum dolor site amettelos photography adore napple [...]</p>
          </div>
          <button onClick={() => go(-1)} aria-label="Previous slide" className="absolute left-0 top-1/2 flex h-[118px] w-[30px] -translate-y-1/2 items-center justify-center"><img src={cdn('files/arow-left.png', 60)} alt="" width="30" height="30" /></button>
          <button onClick={() => go(1)} aria-label="Next slide" className="absolute right-0 top-1/2 flex h-[118px] w-[30px] -translate-y-1/2 items-center justify-center"><img src={cdn('files/arow-right.png', 60)} alt="" width="30" height="30" /></button>
        </div>
      </div>
    </section>
  )
}

function Pagination({ page, pages, url }) {
  if (pages < 2) return null
  const base = 'mx-1 mb-[10px] flex h-[33px] items-center justify-center rounded-[3px] border-[0.667px] text-[16px] leading-[32px]'
  return (
    <div className="relative mt-[7px] flex items-center justify-center text-center">
      {page > 1 && <Link to={url(page - 1)} className={`${base} border-[#edeef2] bg-white px-[15px] text-[#a7a8bc] page-anim`}>Prev</Link>}
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => n === page
        ? <span key={n} className={`${base} w-[35px] border-primary bg-primary text-white`}>{n}</span>
        : <Link key={n} to={url(n)} className={`${base} w-[35px] border-[#edeef2] bg-white text-[#a7a8bc] page-anim`}>{n}</Link>)}
      {page < pages && <Link to={url(page + 1)} className={`${base} w-[82px] border-[#edeef2] bg-white text-[#a7a8bc] page-anim`}>Next</Link>}
    </div>
  )
}

function GridView() {
  return (
    <>
      <section className="pb-[100px] pt-[45px]">
        <div className="container-b">
          <h2 className="relative mb-[15px] text-[40px] font-semibold leading-[48px] md:text-[72px] md:leading-[86.4px]">Guides &amp; Articles</h2>
          <p className="mb-[15px]">A Gara for you to find more about all guides related to car, read, discuss &amp; share with community tips &amp; exerpeice about vehicle</p>
        </div>
      </section>
      <ArticlesFeatured />
      <Rule />
      <section className="pb-[165px] pt-[100px]">
        <div className="container-b">
          <div className="row-b gap-y-[65px]">
            {articles.map((a) => (
              <div key={a.handle} className="w-full px-3 sm:w-1/2 lg:w-1/4">
                <Link to={articleUrl(a)} className="grid"><img src={cdn(a.thumb || a.image, 620)} alt={a.title} className="h-[201px] w-full rounded-[4px] object-cover" /></Link>
                <Link to={articleUrl(a)} className="hk mt-5 text-[24px] font-semibold leading-[32px]">{a.title}</Link>
                <p className="m-0 mt-[15px] leading-[23.996px]">{a.excerpt}</p>
                <div className="mt-[15px]"><BlogMeta a={a} /></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export default function Blog() {
  const { tag } = useParams()
  const [params] = useSearchParams()
  if (params.get('view') === 'grid' && !tag) return <GridView />
  const list = tag ? articles.filter((a) => a.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) : articles
  const page = Number(params.get('page') || 1)
  const pages = Math.ceil(list.length / PER_PAGE)
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const base = tag ? `/blogs/news/tagged/${tag}` : '/blogs/news'
  return (
    <>
      <BlogBanner />
      <section className="pb-[122px] pt-[100px]">
        <div className="container-b">
          <div className="row-b">
            <div className="w-full px-3 lg:w-3/4">
              {shown.length ? shown.map((a) => <PostRow key={a.handle} a={a} />) : <p className="text-[16px]">No articles found.</p>}
              <Pagination page={page} pages={pages} url={(n) => `${base}?page=${n}`} />
            </div>
            <div className="mt-10 w-full px-3 lg:mt-0 lg:w-1/4"><Sidebar /></div>
          </div>
        </div>
      </section>
    </>
  )
}
