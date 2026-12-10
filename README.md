# HYL — Skin & Hair Care, Made Simple

HYL is a skin and hair care shop with **My Shelf**: a private list where anyone who wants to keep their routine straight can track the products they own, when they opened them, how they rate them, and notes on what works for them. Create an account, add products by hand or straight from the shop, and edit or delete them anytime.

**Live site:** https://real-midterm-mu.vercel.app/

## What you can do

- **Browse the shop** without an account: HYL's own hair, skin and body care catalog (stored in our database), plus products from the public [DummyJSON](https://dummyjson.com) API.
- **Create an account, sign in, and sign out** with email and password.
- **My Shelf** (signed in only): add a product, see your list, open one for its details, edit it, and delete it. "Add to my shelf" on any shop product pre-fills the form.
- Your shelf is yours alone: the API refuses anyone who isn't signed in, and nobody can see, change, or delete someone else's items.
- **Cart and checkout:** add HYL products to a cart (it's kept in your browser, so you can fill it before signing in), change quantities, and place an order once signed in. **My Orders** lists your orders with what each line cost. This is a demo store: placing an order takes no payment and ships nothing.

## Built with

- [Next.js](https://nextjs.org) 16 (App Router) with TypeScript and React 19
- [Neon](https://neon.tech) Postgres, queried with [Drizzle ORM](https://orm.drizzle.team)
- [Better Auth](https://www.better-auth.com) for accounts, sign-in sessions, and password hashing
- [Tailwind CSS](https://tailwindcss.com) 4 for base styles
- [Vitest](https://vitest.dev) and [PGlite](https://pglite.dev) (in-memory Postgres) for tests
- Deployed on [Vercel](https://vercel.com)

## Run it on your own computer

You need [Node.js](https://nodejs.org) 20 or newer and a free [Neon](https://neon.tech) Postgres database.

1. Clone the repo and install packages:

   ```bash
   git clone https://github.com/danielsimpson343-oss/real-midterm.git
   cd real-midterm
   npm install
   ```

2. Create the database tables. In the Neon dashboard, open your project's **SQL Editor** and run each file in [`db/`](db/) in order: paste the whole of [`db/001_initial_schema.sql`](db/001_initial_schema.sql) and run it, then do the same with [`db/002_hyl_catalog.sql`](db/002_hyl_catalog.sql) (HYL's product catalog) and [`db/003_orders.sql`](db/003_orders.sql) (orders and their lines). With `psql` installed you can instead run `psql "<your connection string>" -f db/001_initial_schema.sql` and then the same for `002`. Each file is safe to run more than once.

3. Set the environment variables. Copy the example file and fill in the values:

   ```bash
   cp .env.example .env.local
   ```

   Then generate a sign-in secret and paste it into `BETTER_AUTH_SECRET` in `.env.local`:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

4. Start the app and open http://localhost:3000:

   ```bash
   npm run dev
   ```

## Environment variables

Listed in [`.env.example`](.env.example). Real values go in `.env.local` (never committed) and in Vercel's **Settings → Environment Variables** for the live site.

| Name | What it is |
|---|---|
| `DATABASE_URL` | The Neon Postgres connection string |
| `BETTER_AUTH_SECRET` | A long random string that signs sign-in sessions |
| `BETTER_AUTH_URL` | The app's own URL: `http://localhost:3000` locally, the Vercel URL in production |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run the unit tests (no database needed: they use an in-memory Postgres) |
| `npm run lint` | Run ESLint |
| `npm run build` | Production build |

## How it's put together

- `db/001_initial_schema.sql` creates every table. Database changes are plain `.sql` files, run by hand against each environment's database.
- `drizzle/schema.ts` describes the same tables to the app.
- `lib/catalog.ts` merges HYL's own products (the `products` table, grouped by category) with DummyJSON's (in one "Other brands" section at the end) into shop sections, served read-only by `GET /api/products` and `GET /api/products/:slug`. If either source is down, the shop still shows the other.
- `lib/replace-reminder.ts` turns each shelf item's opened date into a "time to replace" reminder: products are flagged "Replace soon" 30 days before, and "Time to replace" once they pass, the usual use-within time after opening (12 months for skin, hair and body care, 6 for makeup, 36 for fragrance). My Shelf shows a badge on each card and a count at the top.
- `db/one-off/` holds one-off data fixes run by hand in the Neon SQL Editor, not part of setup. `remove_test_accounts.sql` removes the test accounts (capstone-test-a through -h) made while checking the site before the demo.
- `lib/hyl-photos.ts` maps each HYL product to a free stock photo from [Unsplash](https://unsplash.com) (Unsplash License), loaded straight from images.unsplash.com. Each product page credits the photographer. If a photo fails to load, the page shows a simple HYL tile instead.
- `lib/nature-photos.ts` holds the site's nature photos (the home page's waterfall, garden, grove, wildflowers and herbs, and the About page's mountain valley), also free Unsplash photos credited on the page. The earth-tone colors live as CSS variables at the top of `app/globals.css`, with a matching dark mode.
- `lib/auth.ts` sets up Better Auth. `app/api/auth/[...all]/route.ts` only lets through the four auth endpoints the app uses (sign up, sign in, sign out, get session).
- `app/api/shelf` is the shelf API: `GET`/`POST /api/shelf` and `GET`/`PATCH`/`DELETE /api/shelf/:id`. Every request checks the session (401 if signed out). Every query is limited to the caller's own items, so someone else's item answers 404.
- `app/shelf/*` are the shelf pages. They call the API from the browser and never touch the database directly.
- `app/api/orders` is the orders API: `GET`/`POST /api/orders` and `GET /api/orders/:id`, with the same 401/404 rules. The browser sends only product slugs and quantities; `lib/order-service.ts` looks up each price in the `products` table and saves the order and its lines in one transaction, copying the name and price so an old order still shows what was paid.
- `lib/cart.ts` keeps the cart in `localStorage`; `app/cart` and `app/orders/*` are the cart and order pages.

## Who built what

- The midterm site (home, shop, product pages, nav, about, 404, Vercel deploy) was built by @danielsimpson343-oss, with @renaldojordan and @jeremyhay on the midterm team.
- The capstone (database, sign-in, the shelf API and pages, tests, README) was built solo by @danielsimpson343-oss. See issues #10–#13 on the [project board](https://github.com/users/danielsimpson343-oss/projects/5).
