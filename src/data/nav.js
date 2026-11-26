// Menus exactly as configured on the original store
export const MAIN_MENU = [
  { title: 'Home', url: '/', children: [{ title: 'Home one', url: '/' }, { title: 'Home two', url: '/' }, { title: 'Home three', url: '/' }] },
  { title: 'wheels & Tires', url: '#_', hot: true },
  {
    title: 'Shop', url: '/collections/all', children: [
      { title: 'Shop Left Sidebar', url: '/collections/all' },
      { title: 'Shop Right Sidebar', url: '/collections/all?view=right-sidebar' },
      {
        title: 'Products types', url: '/collections/all', children: [
          { title: 'Simple Product', url: '/products/amalie-oil®-premium-heavy-duty-dot-3-brake-fluid' },
          { title: 'Variable Image', url: '/products/classic-accessories®-overdrive-polypro™-3-charcoal' },
          { title: 'Variable Color', url: '/products/ansa®-exhaust-kit-efficient-replacement-exhaust' },
        ],
      },
    ],
  },
  {
    title: 'Page', url: '/pages/about-us', children: [
      { title: 'About us', url: '/pages/about-us' },
      { title: 'Main Categories', url: '/pages/categories' },
      {
        title: 'Blog', url: '/blogs/news', children: [
          { title: 'Blog list', url: '/blogs/news' },
          { title: 'Blog grid', url: '/blogs/news?view=grid' },
          { title: 'Blog single', url: '/blogs/news/the-most-reliable-rv-batteries-you-ll-want' },
        ],
      },
      { title: '404', url: '/404' },
    ],
  },
  { title: 'Gallery', url: '/pages/gallery' },
  { title: 'Contact', url: '/pages/contact' },
]

export const CATEGORY_MENU = [
  { title: 'Chrome', url: '/collections/chrome' },
  { title: 'Brakes', url: '/collections/brakes' },
  { title: 'Oil', url: '/collections/oil' },
  { title: 'Steering Wheels', url: '/collections/steering-wheels' },
]

export const FOOTER_MENUS = [
  ['Menu Title', [['News', '/blogs/news'], ['Some collections', '/collections'], ['About us', '/pages/about-us'], ['Order Status', '/pages/order-status']]],
  ['Customer Service', [['Contact', '/pages/contact'], ['About us', '/pages/about-us'], ['Categories', '/pages/categories'], ['Force attempted', '/blogs/news/best-car-wraps-review-buying-guide-in-2022']]],
  ['Brator’s Catalog', [['Chrome', '/collections/chrome'], ['Brakes', '/collections/brakes'], ['Oil', '/collections/oil'], ['Steering Wheels', '/collections/steering-wheels']]],
]
