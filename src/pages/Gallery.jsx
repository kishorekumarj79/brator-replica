import { useState } from 'react'
import { AppStrip } from './Cart'
import { cdn } from '../lib'

// Items of the store's Essential Grid gallery. On the live store this app never finishes loading
// (it shows a spinner); here the same items are rendered as a working grid.
const ITEMS = [
  ['Exhaust', 'files/saddle-room.jpg'], ['Oil', 'files/hot-1.png'], ['Steering Wheels', 'files/slider-01.jpg'], ['Auto Parts', 'files/hot-3.png'],
  ['Air Filters', 'files/hot-d-t-1.png'], ['Headlights', 'products/5c.jpg'], ['Body', 'files/bs-2.jpg'], ['Tires', 'files/hot-2.png'],
  ['Tires', 'files/banner-1.jpg'], ['bestsell-thumb', 'files/bestsell-thumb.png'], ['Exteriors', 'products/2b.jpg'], ['Brakes & Rotors', 'files/bs-1.jpg'],
]

export default function Gallery() {
  const [open, setOpen] = useState(null)
  return (
    <>
      <section className="pb-[50px] pt-10">
        <h2 className="relative mb-10 text-center text-[50px] font-bold leading-[60px]">Our Gallery</h2>
        <div className="container-b">
          <ul className="grid grid-cols-2 gap-[10px] md:grid-cols-3 lg:grid-cols-4">
            {ITEMS.map(([title, img], i) => (
              <li key={i} className="group relative aspect-square overflow-hidden bg-soft">
                <button onClick={() => setOpen(i)} className="block h-full w-full" aria-label={title}>
                  <img src={cdn(img, 600)} alt={title} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/60 font-sans text-[18px] font-bold text-white opacity-0 transition duration-300 group-hover:opacity-100">{title}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
      {open !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-6" onClick={() => setOpen(null)}>
          <img src={cdn(ITEMS[open][1], 1600)} alt={ITEMS[open][0]} className="max-h-full max-w-full" />
        </div>
      )}
      <AppStrip narrow bg={null} textW="max-w-[781px]" title="Get 40% off on Essential Grid Gallery Shopify app - Discount code: BRATOR40" text="Our Gallery Power by Essential Grid Gallery"
        buttons={<a href="#_" className="grid w-full"><img src={cdn('files/Mask_Group_1.png', 400)} alt="Essential Grid Gallery" width="194" height="59" /></a>} />
      <div className="h-[84px]" />
    </>
  )
}
