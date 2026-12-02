import { Link } from 'react-router-dom'

// .loading-overlay__spinner: the theme uses the bootstrap arrow-clockwise icon (26px, white).
// It rotates only inside product cards; on the product page it is static.
export const Spinner = ({ className = '', spin = false }) => (
  <svg viewBox="0 0 16 16" className={`block h-[26px] w-[26px] fill-white stroke-white ${spin ? 'spin' : ''} ${className}`} aria-hidden="true">
    <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2z" />
    <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466" />
  </svg>
)

export const ChevronRight =({ className = '' }) => (
  <span className={`ti ${className}`} aria-hidden="true"><svg viewBox="0 0 16 16"><path fillRule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z" /></svg></span>
)
export const ChevronLeft = ({ className = '' }) => (
  <span className={`ti ${className}`} aria-hidden="true"><svg viewBox="0 0 16 16"><path fillRule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z" /></svg></span>
)
const UserSvg = () => <svg viewBox="0 0 16 16" className="mr-[15px] h-4 w-4 fill-[#999999]"><path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4zm-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10c-2.29 0-3.516.68-4.168 1.332-.678.678-.83 1.418-.832 1.664h10z" /></svg>
const CalSvg = () => <svg viewBox="0 0 16 16" className="mr-[15px] h-[17px] w-[17px] fill-[#999999]"><path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4H1z" /></svg>

// .brator-blog-listing-single-item-info-2  (By <author>   <date>)
export function BlogMeta({ a, date = true, extra }) {
  const to = `/blogs/news/${a.handle}`
  return (
    <div className="flex items-center justify-start">
      <Link to={to} className="mr-[35px] flex items-center text-[13px] leading-[30.004px] text-muted"><UserSvg />By<span className="ml-[5px] leading-[32px] text-black">{a.author}</span></Link>
      {date && <Link to={to} className="mr-[35px] flex items-center text-[13px] leading-[30.004px] text-muted"><CalSvg /><time className="leading-[32px]">{a.date}</time></Link>}
      {extra}
    </div>
  )
}

// .brator-banner-area.design-four — page banner (collections, about, search, categories).
// Below 1600px the theme darkens it (#00000070) and switches the text to white.
export function Banner({ title, to = '/pages/contact', img, children }) {
  return (
    <section className="pt-[30px]">
      <div className="container-b">
        <div className="relative break-all rounded-[5px] bg-[#f3f3f7] bg-cover bg-right-top bg-no-repeat p-[50px] before:absolute before:inset-0 before:block before:rounded-[5px] before:bg-[#00000070] md:p-[100px] lg:pb-[135px] lg:pl-[165px] lg:pr-0 lg:pt-[135px] xxxl:break-normal xxxl:before:hidden"
          style={img ? { backgroundImage: `url(${img})` } : undefined}>
          <div className="relative z-[1]">
            <h2 className="mb-5 text-[50px] font-bold leading-[60px] md:text-[72px] md:leading-[90px]"><Link to={to} className="hk text-white xxxl:text-black">{title}</Link></h2>
            <p className="m-0 font-medium text-white xxxl:font-normal xxxl:text-body">{children}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
