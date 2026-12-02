import { useState } from 'react'
import Icon from '../components/Icon'

const MAP = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d51752.24249393314!2d127.89407567418579!3d35.8363697037076!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x356f817cee86fed3%3A0xfe4a3b59744237a6!2sUngyang-myeon%2C%20Geochang-gun%2C%20Gyeongsangnam-do%2C%20South%20Korea!5e0!3m2!1sen!2sbd!4v1639978672834!5m2!1sen!2sbd'
const field = 'mb-[15px] h-[45px] w-full rounded-[4px] border-[0.667px] border-input bg-white px-[17px] py-3 font-arial text-[15px] leading-[45px] text-black outline-none placeholder:text-muted'

function Location({ label }) {
  return (
    <div className="mb-[50px]">
      <span className="mb-[15px] block text-[12px] uppercase leading-[32px] text-muted">{label}</span>
      <p className="m-0 text-[16px] capitalize leading-[28px] text-black">925 Bald Hill St, Asheville, NC 28803</p>
      <a href="#_" className="block text-[16px] leading-[32px]">(+005) 800 500 1234</a>
      <a href="#_" className="block text-[16px] leading-[32px]">info@brator.com</a>
    </div>
  )
}

// Contact + Order Status share this template (Order Status has no map and no section headings)
export default function Contact({ title }) {
  const contact = title === 'Contact'
  const [sent, setSent] = useState(false)
  return (
    <>
      {contact && (
        <section>
          <div className="container-b"><iframe title="Map" src={MAP} loading="lazy" className="mt-5 block h-[400px] min-h-[400px] w-full border-0" /></div>
        </section>
      )}
      {/* .brator-blog-header-area */}
      <section className="pb-[100px] pt-[45px]">
        <div className="container-b">
          <h2 className="relative mb-[15px] text-[40px] font-semibold leading-[48px] md:text-[72px] md:leading-[86.4px]">{title}</h2>
          {contact && <p className="mb-[15px]">Hi, we are always open for cooperation and suggestions, contact us in one of the ways below</p>}
        </div>
      </section>
      {/* .brator-contact-area */}
      <section className="pb-[141px]">
        <div className="container-b">
          <div className="row-b">
            <div className="mb-10 w-full px-3 lg:mb-0 lg:w-5/12">
              <div className="max-w-[445px]">
                {contact && <h2 className="relative mb-[70px] text-[40px] font-bold leading-[48px]">Information</h2>}
                <h3 className="relative mb-5 text-[20px] font-semibold leading-[24px]">Location</h3>
                <Location label="store" />
                <Location label="warehouse925" />
                <h3 className="relative mb-5 text-[20px] font-semibold leading-[24px]">social</h3>
                <div className="flex items-center justify-start">
                  {['twitter', 'facebook', 'youtube', 'instagram'].map((s) => <a key={s} href="#_" aria-label={s} className="mr-[15px] text-[15px] leading-[32px] text-black hover:text-primary"><Icon name={s} /></a>)}
                </div>
              </div>
            </div>
            <div className="w-full px-3 lg:w-7/12">
              {contact && <h2 className="relative mb-[70px] text-[40px] font-bold leading-[48px]">Drop Us A Line</h2>}
              <span className="mb-[30px] block text-[14px] leading-[32px] text-body">Required fields are marked *</span>
              {sent ? (
                <p className="text-[16px] text-black">Thanks for contacting us. We'll get back to you as soon as possible.</p>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
                  <div className="relative flex h-[60px]"><input type="text" name="name" placeholder="Name" aria-label="Name" className={field} /></div>
                  <div className="relative flex h-[60px]"><input type="email" name="email" required placeholder="Email" aria-label="Email" className={field} /></div>
                  <div className="relative flex h-[60px]"><input type="tel" name="phone" placeholder="Phone number" aria-label="Phone number" className={field} /></div>
                  <div className="relative flex h-[165px]"><textarea name="body" placeholder="Comment" aria-label="Comment" className={`${field} h-[150px] resize-none font-sans leading-[27.855px]`} /></div>
                  <label className="relative block h-[33px] cursor-pointer">
                    <input type="checkbox" className="peer absolute left-0 top-0 z-[1] h-full w-full cursor-pointer opacity-0" />
                    <span className="relative pl-[30px] text-[14px] leading-[32px] text-body before:absolute before:left-0 before:top-[-2px] before:block before:h-5 before:w-5 before:rounded-[3px] before:border before:border-[#c4c4c4] before:bg-white peer-checked:before:border-primary peer-checked:before:bg-primary">Save my name &amp; email in this browser for next time i comment</span>
                  </label>
                  <button type="submit" className="mt-[15px] inline-block h-[52px] w-[185px] rounded-[4px] border-2 border-primary bg-primary px-5 py-[15px] text-[16px] font-bold capitalize leading-[16px] text-white btn-anim">Send</button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
