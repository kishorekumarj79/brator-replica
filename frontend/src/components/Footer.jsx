import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'
import site from '../data/site.json'
import { FOOTER_MENUS } from '../data/nav'
import { cdn } from '../lib'

// .brator-newsletter-area.design-one
export function Newsletter() {
  const [done, setDone] = useState(false)
  return (
    <section className="border-t-[0.667px] border-line bg-softer py-[90px]">
      <div className="container-b">
        <div className="row-b">
          <div className="w-full px-3 lg:w-5/12">
            <h2 className="relative mb-[15px] text-[30px] font-bold leading-[36px]">Get <span className="leading-[32px] text-primary">10%</span> Discount</h2>
            <p className="mb-[15px]">Subscribe our newsletter and get 10% discount for your first order</p>
          </div>
          <div className="w-full px-3 lg:ml-[8.333333%] lg:w-1/2">
            <form onSubmit={(e) => { e.preventDefault(); setDone(true) }} className="flex items-start justify-start">
              <input type="email" required placeholder="Email" aria-label="Email" className="field-b w-[calc(100%-130px)] min-w-0 text-left text-[#999]" />
              <button className="relative -ml-[5px] flex h-[52px] w-[130px] shrink-0 items-center justify-center rounded-r-[4px] border-2 border-primary bg-primary px-5 py-[15px] text-[16px] font-bold capitalize leading-[16px] text-white btn-anim">Subscribe</button>
            </form>
            <p className="mb-[15px] mt-[5px]">
              {done ? 'Thanks for subscribing!' : <>By subscribing, you accepted the our<a href="#_" className="ml-[5px] text-[14px] leading-[32px] text-black underline">Policy</a></>}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

const SOCIAL = ['twitter', 'facebook', 'youtube', 'instagram']

export default function Footer() {
  return (
    <>
      <div className="h-px bg-line" />
      <div className="h-px bg-line" />
      <footer className="text-[15px]">
        <div className="bg-softer pb-[50px] pt-[100px]">
          <div className="container-b">
            <div className="row-b">
              <div className="mb-10 w-full px-3 md:w-1/2 xl:mb-0 xl:w-1/3">
                <img src={cdn(site.assets.logo, 382)} alt="Brator parts" width="191" height="35" className="inline h-[35px] w-[191px]" />
                <h6 className="relative mb-[30px] mt-[10px] text-[14px] font-bold leading-[24px]">#1 US's biggest online marketplace for car spare OEM &amp; Aftermarkets.</h6>
                <p className="mb-[10px] leading-[23.996px]">All manufacturer names, symbols, and descriptions, used in our images and text are used solely for identification purposes only. It is neither inferred nor implie...</p>
                <div className="mt-[35px] flex items-center justify-start">
                  {SOCIAL.map((s) => <a key={s} href="#_" aria-label={s} className="mr-5 grid text-[18px] text-black last:mr-0 hover:text-primary"><Icon name={s} /></a>)}
                </div>
              </div>
              {FOOTER_MENUS.map(([title, links], i) => (
                <div key={title} className={`mb-10 w-1/2 px-3 md:w-1/3 xl:mb-0 xl:w-1/6 ${i === 0 ? 'xl:ml-[8.333333%]' : ''}`}>
                  <h6 className="relative mb-[35px] text-[20px] font-semibold leading-[24px]">{title}</h6>
                  {links.map(([t, url]) => <Link key={t} to={url} className="block w-full text-[14px] leading-[32px] text-body hover-ul">{t}</Link>)}
                </div>
              ))}
            </div>
          </div>
        </div>
        <CopyrightBar />
      </footer>
    </>
  )
}

export function CopyrightBar() {
  return (
    <div className="relative bg-softer py-[50px]">
      <div className="container-b">
        <p className="m-0 text-center leading-[23.996px]">© 2022<Link to="/" className="hk mx-1 text-[14px] font-semibold leading-[32px] text-black">Brator Inc.</Link>All Rights Reserved</p>
      </div>
    </div>
  )
}
