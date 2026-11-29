# DZONE Collection

**Live:** https://dzone.rakta-bandhan-edge.workers.dev

Storefront for **DZONE Collection**, a watch and accessories retailer at Royal Arcade, Surat (since 2016). Customers browse the full catalogue, build a bag and place an order request that is confirmed with the store on WhatsApp.

## Features

- Landing page with animated hero, collections, brands, reviews and FAQ
- Shop with category, style, brand and price filters, search, sorting and pagination
- Product pages with gallery, quantity, related pieces and WhatsApp enquiry
- Persistent bag (drawer and page), guest checkout with validation
- Order request page that sends the full order to the store on WhatsApp
- Mega-menu navigation, site search (`/` or `Ctrl+K`), responsive down to 320px
- Motion with GSAP and Lenis, fully disabled under `prefers-reduced-motion`

## Tech stack

| Area | Choice |
| --- | --- |
| UI | React 19, TypeScript |
| Build | Vite 6 |
| Routing | React Router 7 |
| Styling | Tailwind CSS 4, Radix primitives (shadcn/ui) |
| Motion | GSAP + ScrollTrigger, Lenis |
| Hosting | Cloudflare Workers (static assets) |

## Getting started

Requires Node.js 20 or later.

```bash
npm install
npm run dev        # http://127.0.0.1:5173
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run the TypeScript compiler |
| `npm test` | Run unit tests (cart, checkout, pagination) |
| `npm run deploy` | Build and deploy to Cloudflare |

## Project structure

```
public/            Static assets: product photos (images/), brand art (brand/)
src/
  components/      Layout, navigation, footer, shared UI kit
  components/ui/   Radix-based primitives (dialog, sheet, testimonial)
  data/            Product catalogue (products.json)
  lib/             Catalogue helpers, cart, orders, motion setup
  pages/           Home, shop, product, checkout, about, contact
  styles/          Design tokens and global styles
tests/             Unit tests
wrangler.jsonc     Cloudflare Workers configuration
```

## Deployment

The site deploys to Cloudflare Workers as a static single-page app.

```bash
npx wrangler login   # once per machine
npm run deploy
```

## Orders

Checkout creates an **order request**, not a payment. The customer confirms it with the store on WhatsApp, where availability, payment and delivery are agreed. Online payments can be added later behind a server-side order API.

## Catalogue

Product names, prices, descriptions and photos come from the store's existing listings in `src/data/products.json`. Prices are in Indian rupees.
