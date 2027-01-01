# Marwar Kart

Mobile-first storefront and solo-operator admin for a curated Meesho reselling business in India.
Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS, Zod.

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in values
npm run dev                  # http://localhost:3000
```

Checks to run before deploying:

```bash
npm run typecheck && npm run lint && npm run build
```

Other scripts: `npm run seed:images` regenerates the placeholder product art in `public/products`.

## Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `ADMIN_PASSCODE` | server | Passcode for `/admin`. Required in production. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | public | WhatsApp number with country code, digits only (`919876543210`). |
| `NEXT_PUBLIC_UPI_ID` | public | Your UPI ID. Drives the QR code and pay link for prepaid orders. |
| `NEXT_PUBLIC_SITE_URL` | public | Site origin for SEO tags and the sitemap. Optional on Vercel/Netlify. |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | server | Order alerts. Without them alerts are printed to the server console. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | server | Durable storage. Set both to switch from the in-browser demo mode to Supabase. |
| `SCRAPINGBEE_API_KEY` | server | Meesho importer provider (first choice). |
| `APIFY_API_TOKEN`, `APIFY_ACTOR_ID` | server | Meesho importer provider (second choice). Needs an actor that accepts `startUrls`. |

`NEXT_PUBLIC_*` values are inlined at build time and visible to everyone. Everything else stays on the server. **Never** put the Supabase service key in a `NEXT_PUBLIC_` variable.

## Admin

Open `/admin` and enter `ADMIN_PASSCODE`. The passcode is checked by `POST /api/admin/auth`, which sets a signed, HTTP-only, `SameSite=Strict` cookie valid for 7 days. If `ADMIN_PASSCODE` is unset, development uses `marwar123` (with a console warning) and production refuses to log in.

| Page | What it does |
| --- | --- |
| `/admin` | Profit cards and the order tracker (status, copy address, open Meesho link). |
| `/admin/products` | Product table, quick margin/price edit, stock toggle, duplicate, delete, add/edit modal. |
| `/admin/import` | Meesho importer and review queue. |
| `/admin/settings` | Default markup (flat ₹ or %), COD on/off, free-delivery threshold and delivery fee. |

## Connect Supabase (checklist)

Without Supabase the app runs in demo mode: products come from `src/lib/db/seed.ts`, admin edits are saved only in your browser, and orders and settings sit in server memory. Customers never see your edits. Supabase fixes all of that.

1. Create a Supabase project.
2. Open the SQL editor and run `supabase/schema.sql`. It creates `products`, `orders`, `order_items` and `store_settings`, turns on row-level security with no public policies, and adds a `public_products` view. If you ran an earlier version of the file, run the "upgrading" block at the bottom as well.
3. In Project Settings → API, copy the project URL and the `service_role` key.
4. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` and in your host's environment settings (Vercel/Netlify). Redeploy.
5. Sign in to `/admin`. The yellow "Supabase isn't connected" banner disappears. Open **Products** and click **Load sample products** (only shown while the table is empty), or import your own.
6. Place a test order and check that it shows up in **Orders** and in Telegram.

What changes once connected: the storefront reads products and settings from Supabase (cached up to 60 seconds), orders are priced and stored in the database, the admin talks to authenticated API routes instead of `localStorage`, and order IDs become `MK-1001`, `MK-1002`, and so on.

The service-role key bypasses row-level security, so it is used only in server code (`src/lib/server/store/supabase.ts`, a small PostgREST client with no SDK). Browsers read nothing from Supabase directly.

## Meesho importer

Open `/admin/import`. Nothing goes live until you publish it from the review queue.

**Mode A: paste URLs.** One Meesho product link per line, up to 10. The server (`POST /api/admin/import-meesho`) only accepts `meesho.com` links and picks a provider:

1. `SCRAPINGBEE_API_KEY` set: ScrapingBee renders the page and the importer reads it.
2. Else `APIFY_API_TOKEN` and `APIFY_ACTOR_ID` set: runs that Apify actor with `startUrls`.
3. Else a plain server-side fetch. Meesho often blocks these, so expect failures until you add a key.

From each page it extracts title, supplier price, images, category, rating, sizes and colors, and parses the newline-separated description ("Material: Cotton" lines become specifications, short lines become highlights).

**Mode B: upload JSON or CSV.** Drag a file from a scraper or browser extension onto the drop area. Recognised columns (case and punctuation are ignored): `title`/`name`, `price`, `images` (separated by `|`), `sizes`, `colors`, `category`, `description`, `rating`, `url`, `id`. You see a preview table before anything is queued.

**Pricing.** Each item gets your default markup from Settings (flat ₹ or %), rounded up to a price ending in 9 when that is within ₹5. The strikethrough MRP is 25-35% above the selling price (a stable value per product) and ends in 9. You can edit cost, margin and price per row.

**Review queue.** Edit the title, category, price or margin, remove watermarked images, then **Publish to Store** or **Publish All**. The queue is kept in your browser, so a refresh doesn't lose it.

**Duplicates.** Products are matched by Meesho product id, then by source URL. Re-importing an existing product updates its price, stock and rating and never creates a second copy. The queue marks these rows "Already in your catalogue".

Scraping Meesho may conflict with its terms of use, and page layouts change without notice. Treat the URL importer as best effort and check the queue before publishing. Only import products you are allowed to resell.

## Telegram alerts

1. In Telegram, message [@BotFather](https://t.me/BotFather), send `/newbot`, and copy the bot token.
2. Open a chat with your new bot and send it any message.
3. Open `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy `message.chat.id`. For a group, add the bot to the group and use the group's id (it starts with `-`).
4. Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`, then restart.

Each order sends the customer details, items, and a private block with the Meesho URL, cost and profit. A failed Telegram call never blocks the customer's order; it is logged on the server.

## How private data stays private

- `AdminProduct` (supplier URL, cost, margin, profit) and `PublicProduct` are separate types in `src/types/index.ts`.
- Storefront pages read only through `src/lib/db/public-catalog.ts`, which maps every product with `toPublicProduct()` (explicit field picks, no spreading).
- Orders are priced on the server from product IDs. The browser never sends a price, and shipping rules and the COD setting are enforced server-side.
- Files that hold supplier data import `server-only`, so importing them from a client component fails the build.

## Deploying

Works on Vercel and Netlify with the default Next.js build. Set the environment variables in the host's dashboard. Nothing is written to disk at runtime.

## Project layout

```
src/app/(store)/        storefront: home, products, category/[slug], product detail, wishlist, checkout, policies, contact
src/app/admin/          admin pages (orders, products, import, settings)
src/app/api/            orders, admin auth, products, orders, settings, import-meesho
src/components/         store/ and admin/ UI, toasts
src/lib/pricing.ts      margin calculator
src/lib/import/         Meesho URL, page and file parsers, staging and duplicate logic (pure, no I/O)
src/lib/db/             repository interfaces, localStorage and API-backed repositories, seed data
src/lib/server/         server-only: auth, Telegram, order service, store backends (memory, Supabase), scraper providers
src/types/index.ts      AdminProduct vs PublicProduct, orders, cart, staged imports
supabase/schema.sql     database schema
```
