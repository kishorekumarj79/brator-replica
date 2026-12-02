// /pages/test-page-of-coentent — the theme's default page template (.brator-banner-area + rich text)
export default function BasicPage({ title = 'Test page of coentent', paragraphs = 3 }) {
  return (
    <>
      <section className="pt-[30px]">
        <div className="container-b">
          <div className="rounded-[5px] bg-soft p-[50px] md:p-[100px]"><h2 className="relative text-[35.2px] font-bold leading-[42.24px]">{title}</h2></div>
        </div>
      </section>
      <section className="pb-[90px] pt-[90px]">
        <div className="container-b">
          {Array.from({ length: paragraphs }, (_, i) => <p key={i} className="mb-[15px] text-[16px] leading-[28px]">Add a title and description to see how this Page might appear in a search engine listing</p>)}
        </div>
      </section>
    </>
  )
}
