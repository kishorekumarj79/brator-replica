# Brator parts: frontend replica

A React + Vite + Tailwind CSS (v4) replica of the Brator auto-parts storefront frontend
(home, collection, product and cart pages, plus header, footer, cart drawer and mobile menu).

**The one difference from the original:** there is no Shopify. Products and site content come from
local JSON files in `src/data/`, and the cart is client-side state saved in `localStorage`.
Checkout is a stub that places no order.

## Run

Requires Node 20.19+ (Vite 7). Tested on Node 24.18 / npm 11.

```powershell
npm install
```

```powershell
npm run dev
```

Open http://localhost:5180. To build for production, run `npm run build`; the output goes to `dist/`.
Because it uses client-side routing, any static host needs an SPA fallback to `index.html`.

## Structure

| Path | What |
| --- | --- |
| `src/index.css` | Tailwind import and the design tokens taken from the live store (`#f73312` primary, `#262627` header, `#f2f2f7` grey sections, Assistant font) |
| `src/data/products.json` | Product catalogue: price, compare-at price, type, collections, options |
| `src/data/site.json` | Categories, makes, brands, articles, sidebar filters |
| `src/context/CartContext.jsx` | Cart and wishlist state (persisted to `localStorage`) |
| `src/components/` | Header (top bar, search, category menu, sticky nav, mobile drawer), Footer and newsletter, ProductCard, Slider, CartDrawer, Logo |
| `src/pages/` | `Home`, `Collection` (`/collections/:handle`), `Product` (`/products/:handle`), `Cart` |

## Images

Product, category, banner, article, brand and logo images are the store's own images. The site
**links to them on Shopify's public CDN** (`cdn.shopify.com/s/files/1/0607/2506/7963/...`); none are copied
into this repo. Paths are stored in `products.json` (`images`) and `site.json` (`image`, `assets`), and
`cdn(path, width)` in `src/lib.js` builds the URL with a resize width.

- The images only load while the Shopify store's files exist. To make the site self-contained, download them
  into `public/` and change `CDN` in `src/lib.js` to `/`.
- Most of these are demo images from the commercial Brator theme. Check that your licence covers them
  before you publish the site.