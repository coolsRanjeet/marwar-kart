# Marwar Kart

Mobile-first storefront and solo-operator admin for a curated Meesho reselling business in India.
Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS, Zod.

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in values
npm run dev                  # http://localhost:3000
```

Other scripts: `npm run build`, `npm run lint`, `npm run typecheck`, `npm run seed:images` (regenerates the placeholder product art in `public/products`).

### Environment variables

| Variable | Purpose |
| --- | --- |
| `ADMIN_PASSCODE` | Passcode for `/admin`. Required in production. |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Order alerts. Optional; without them alerts are printed to the server console. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Number for "Order on WhatsApp", with country code, digits only (e.g. `919876543210`). |
| `NEXT_PUBLIC_UPI_ID` | Your UPI ID. Drives the QR code and pay link on the order confirmation page for prepaid orders. |

`NEXT_PUBLIC_*` values are inlined at build time and visible to everyone. Everything else stays on the server.

## Admin

Open `/admin` and enter `ADMIN_PASSCODE`. The passcode is checked by `POST /api/admin/auth`, which sets a signed, HTTP-only, `SameSite=Strict` cookie valid for 7 days. The passcode is never sent to the browser.

If `ADMIN_PASSCODE` is unset, development mode uses `marwar123` (with a console warning). Production refuses to log in.

## Telegram alerts

1. In Telegram, message [@BotFather](https://t.me/BotFather), send `/newbot`, and copy the bot token.
2. Open a chat with your new bot and send it any message.
3. Open `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy `message.chat.id`. For a group, add the bot to the group and use the group's id (it starts with `-`).
4. Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`, then restart.

Each order sends the customer details, items, and a private block with the Meesho URL, cost and profit. A failed Telegram call never blocks the customer's order; it is logged on the server.

## How data works today (read this)

The app runs with no database. This has limits you should know about:

- **Catalogue**: served from seed data in `src/lib/db/seed.ts` (server-only). The storefront never receives `sourceUrl`, `meeshoCost`, margins or profit: pages read through `getPublicProducts()`, which maps every product with `toPublicProduct()`.
- **Admin product edits** are saved in the admin browser's `localStorage`. They do **not** change what customers see, and they are not used when pricing orders. Orders are always priced on the server from the seed catalogue.
- **Orders** are priced on the server, sent to Telegram, and buffered in server memory (last 500). The admin dashboard pulls them into its own `localStorage` when you open or refresh it, and keeps the order status you set there. Server memory is lost on restart and is per-instance on serverless hosts, so treat **Telegram as the durable record** until you add a database.
- **Cart** and the last order (for the confirmation page) live in the customer's `localStorage`.

In short: the app is fully usable for taking orders today, but to manage products and order history durably from `/admin`, connect Supabase.

## Connect Supabase later

1. Create a Supabase project and run `supabase/schema.sql` in the SQL editor. It creates `products`, `orders`, `order_items`, locks them with RLS (no public policies), and adds a `public_products` view exposing only customer-safe columns.
2. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to your server environment. Never use `NEXT_PUBLIC_` for the service key.
3. Implement the interfaces in `src/lib/db/types.ts` (`ProductRepository`, `OrderRepository`) against Supabase and return them from a new factory next to `createLocalAdminRepositories` in `src/lib/db/local-admin-repository.ts`. The admin UI only depends on those interfaces.
4. Replace the seed reads in `src/lib/db/public-catalog.ts` (read `public_products`) and `src/lib/server/order-service.ts` (read `products`, write `orders`/`order_items`). Because the admin would then call authenticated API routes instead of `localStorage`, add the routes under `src/app/api/admin/` and check `isAdminAuthenticated()` in each.

## Deploying

Works on Vercel and Netlify with the default Next.js build. Set the environment variables in the host's dashboard. Nothing is written to disk at runtime.

## Project layout

```
src/app/(store)/        storefront pages (home, products, product detail, checkout, order-success)
src/app/admin/          admin dashboard
src/app/api/            orders, admin auth, admin data
src/components/         store/ and admin/ UI
src/lib/pricing.ts      margin calculator
src/lib/db/             repository interfaces, localStorage repos, seed data, mappers
src/lib/server/         server-only: auth, Telegram, order service, rate limiting
src/types/index.ts      AdminProduct vs PublicProduct, orders, cart
supabase/schema.sql     database schema for later
```
