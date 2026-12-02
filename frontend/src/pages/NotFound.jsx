import { Link } from 'react-router-dom'
import { cdn } from '../lib'

// 404 template: patterned background, no footer (only the copyright bar, added by App)
export default function NotFound() {
  return (
    <section className="flex min-h-[564px] items-start justify-center bg-repeat pt-[138px] text-center" style={{ backgroundImage: `url(${cdn('files/pattern-bg-01.jpg', 600)})` }}>
      <div>
        <p className="mb-[15px] text-[90px] font-semibold leading-[100px] text-[#f53314]">404</p>
        <h1 className="relative mb-5 text-[40px] font-bold leading-[48px]">Page not found</h1>
        <Link to="/collections/all" className="inline-block h-[52px] rounded-[4px] border-2 border-primary bg-primary px-5 py-[15px] text-[16px] font-bold capitalize leading-[16px] text-white btn-anim">Continue shopping</Link>
      </div>
    </section>
  )
}
