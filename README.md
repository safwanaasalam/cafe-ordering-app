# Brew & Bite Café — Online Ordering Prototype

A working prototype of a local café website: customers browse the menu, order for **pickup or home delivery**, pay (simulated), and track their order. Staff get an **admin area** and a **delivery view**.

Built for the EduNest / Astrra Tech *Backend & Website Development Intern* assignment. This is an assessment prototype, not a live business. All business details, orders and payments are **sample/test data**.

| | |
|---|---|
| **Live site** | https://cafe-ordering-app-three.vercel.app |
| **API** | Same domain, under `/api` (single deployment, no separate API URL) |
| **Repository** | https://github.com/safwanaasalam/cafe-ordering-app |

---

## Demo credentials (test data only)

| Role | Login URL | Email | Password |
|---|---|---|---|
| Admin | `/login` | `admin@cafe.test` | `admin@1234` |
| Delivery member | `/login` | `delivery@cafe.test` | `delivery@5678` |

Customers do not need an account. After checkout they get a random 10-character order reference and can use it on `/track`.

**Serviceable pincodes (sample delivery area):** `683104` (Kalamassery), `682021` (Kakkanad), `682024` (Edappally). Any other pincode is refused for delivery orders.

---

## Features

**Customer**
- Menu grouped into Hot Beverages, Cold Beverages, Snacks and Desserts, with photos, descriptions and prices
- Cart (kept in the browser), quantity controls, Pickup / Delivery choice
- Checkout form (name, phone, address, pincode) with order summary shown before placing the order: items, subtotal, delivery fee, total
- Mock payment screen (success, failure, pay later) with a **10-minute payment window**
- Order status page with live progress tracker, recent orders list and `/track` lookup by reference

**Admin**
- Secure login, role-restricted
- View all orders, accept or reject, move through every stage, assign a delivery member
- Add, edit and disable menu items (no hard delete, so old orders stay intact)
- Full status history showing **who** made each change and when
- Separate "Awaiting payment" section for unpaid orders

**Delivery member**
- Role-restricted page showing only the orders assigned to them
- Start delivery and mark delivered

**Order stages implemented:** Placed → Accepted → Preparing → Ready → Out for Delivery → Delivered, plus Cancelled. All required stages are implemented. Pickup orders skip *Out for Delivery* (Ready → Delivered).

---

## Tech stack and why

| Layer | Choice | Reason |
|---|---|---|
| Framework | **Next.js 16** (App Router, JavaScript) with Tailwind CSS | One codebase and one deployment for pages and API. Server-rendered pages give good SEO. Route handlers run on Node.js, so the API is plain Node code. |
| Backend | Next.js route handlers (Node.js) instead of a separate Express server | Removes CORS and a second host to maintain. All business logic is written by hand in the route handlers and in `lib/`. |
| Database | **Supabase** (managed PostgreSQL) | Relational data fits orders, items and history. Free tier. |
| Auth | Supabase Auth (email and password, hashed, session cookies) | No custom password storage. Roles are kept in a `profiles` table and checked on the server. |
| Hosting | **Vercel** (app) + Supabase (database) | Free tiers, automatic HTTPS, deploy on every push to `main`. |

The assignment allows a stack other than Express when the choice is explained. Next.js route handlers run on Node.js, and the API layer (routes, validation, role checks, pricing rules) is implemented in the same way an Express app would do it.

---

## Run locally

**You need:** [Node.js](https://nodejs.org) (LTS version), [Git](https://git-scm.com), and a free [Supabase](https://supabase.com) account. Allow about 15 minutes.

### Step 1: Download the code
```bash
git clone https://github.com/safwanaasalam/cafe-ordering-app.git
cd cafe-ordering-app
npm install
```

### Step 2: Create your own database
1. Sign in at supabase.com and click **New project**. Choose any name, set a database password, and pick the nearest region. Wait about 2 minutes for it to finish.
2. In the left menu open **SQL Editor** and click **New query**.
3. Open the file `supabase/schema.sql` from this repo, copy **everything**, paste it into the editor and click **Run**. Expect "Success. No rows returned."
4. Click **New query** again, paste the contents of `supabase/seed.sql` and click **Run**. This adds the sample menu and delivery pincodes.

### Step 3: Create the two demo staff accounts
1. In the left menu open **Authentication**, then **Users**, then **Add user** and choose **Create new user**.
2. Create these two, and **tick "Auto Confirm User"** each time:
   - Email `admin@cafe.test`, password `admin@1234`
   - Email `delivery@cafe.test`, password `delivery@5678`
3. Go back to **SQL Editor**, open a new query, paste this and click **Run**. It gives each account its role:
   ```sql
   insert into profiles (id, name, role)
   select id, 'Cafe Admin', 'admin' from auth.users where email = 'admin@cafe.test';

   insert into profiles (id, name, role)
   select id, 'Delivery Member 1', 'delivery' from auth.users where email = 'delivery@cafe.test';
   ```
   You should see "Success. 1 row affected" for each.

### Step 4: Connect the app to your database (environment variables)
The app reads its private settings from a file called `.env.local`. This file is never uploaded to GitHub, so you create it yourself.

1. In the project folder, copy the template:
   ```bash
   cp .env.example .env.local
   ```
   (On Windows use `copy .env.example .env.local`.)
2. In Supabase, open **Project Settings** (gear icon), then **API Keys** (older dashboards: **API**). You need three values:
   - **Project URL**, which looks like `https://abcdefgh.supabase.co`
   - **anon / publishable key**
   - **service_role / secret key** (if you only see "Publishable" and "Secret" keys, use those. The older pair is under the "Legacy" tab.)
3. Open `.env.local` in any text editor and fill it in like this:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ENABLE_MOCK_PAYMENT=true
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

   | Variable | What it is |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | The address of your database project |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | A public key the login page uses. Safe in the browser |
   | `SUPABASE_SERVICE_ROLE_KEY` | A **secret** admin key used only by the server. Never share it or commit it |
   | `ENABLE_MOCK_PAYMENT` | `true` turns on the fake payment screen |
   | `NEXT_PUBLIC_SITE_URL` | The website's own address |

   **Common mistakes:** no quotes around values, no spaces around `=`, the URL must end at `.supabase.co` (nothing after it, such as `/rest/v1`), and the file must be named exactly `.env.local`.
4. **Save the file.** Create it **before** running or building the app. The app will not start without these values.

### Step 5: Start the app
```bash
npm run dev
```
Open http://localhost:3000. If you change `.env.local` later, stop the app (Ctrl + C) and start it again.

### If something goes wrong
| Message | Cause and fix |
|---|---|
| `supabaseUrl is required` | `.env.local` is missing, misnamed, or empty. Redo Step 4 and restart. |
| `PGRST125: Invalid path` | The URL has extra text after `.supabase.co`. Remove it. |
| `permission denied for table` | `schema.sql` did not run fully. Run it again in the SQL Editor. |
| Login says "Forbidden" | The two `profiles` rows from Step 3 are missing. Run that SQL again. |
| Login says "Invalid login credentials" | The user was created without "Auto Confirm User". Delete it and recreate it. |
---

## Test the main order flow (about 3 minutes)

1. Open `/menu`, add a hot and a cold drink, open the cart.
2. Choose **Delivery**, enter any name, a 10-digit phone, an address and pincode `683104`, then place the order. (Try `999999` first to see the pincode check.)
3. On the payment screen click **Pay successfully**.
4. Log in at `/login` as the **admin**. Accept the order, then move it to Preparing → Ready.
5. On the Ready order, **assign Delivery Member 1**.
6. In a private window log in as the **delivery member**, press **Start delivery**, then **Mark delivered**.
7. Open the order's status page (or `/track` with the reference). It shows Delivered, and the admin's order details show the full history with staff names.

**Rule checks worth trying:** an unpaid order cannot be accepted or assigned (it can be cancelled); an order unpaid for more than 10 minutes expires automatically; a status cannot skip stages (e.g. Accepted → Delivered is refused); a delivery user opening `/admin` is redirected away.

---

## Database schema

Six tables in PostgreSQL (see `supabase/schema.sql`):

```
profiles (id → auth.users, name, role: admin | delivery)
menu_items (id, name, category, description, price, image_url, is_active)
service_pincodes (pincode, area_name)
orders (id, public_ref, customer_name, customer_phone, order_type, delivery_address,
        delivery_pincode, subtotal, delivery_fee, total, status, payment_status,
        assigned_to → profiles, created_at)
order_items (id, order_id → orders, menu_item_id → menu_items,
             item_name, unit_price, quantity)       -- price/name snapshot
order_status_history (id, order_id → orders, status,
                      changed_by → profiles, changed_by_label, changed_at)
```

Relationships: an order has many `order_items` and many `order_status_history` rows, and may be assigned to one delivery `profile`. Item name and price are **copied** into `order_items` at order time, so later menu edits never change past orders.

Order creation and status changes run inside Postgres functions, so a failed write can't leave a partial order or a status without its history.

---

## API routes

| Route | Who | Purpose |
|---|---|---|
| `GET /menu`, `/`, `/track` | Public | Customer pages (server-rendered) |
| `POST /api/orders` | Public | Validate, price on the server, create order |
| `GET /api/orders/[ref]` | Public (needs the reference) | Safe order details and history |
| `POST /api/payments/mock` | Public (test mode only) | Simulated payment result |
| `GET /api/me` | Staff | Current user's role and name |
| `GET /api/admin/orders` | Admin | All orders with items and history |
| `GET /api/admin/delivery-members` | Admin | Delivery staff for the assign dropdown |
| `PATCH /api/admin/orders/[id]/status` | Admin | Change status (rules enforced, history recorded) |
| `PATCH /api/admin/orders/[id]/assign` | Admin | Assign a delivery member |
| `GET, POST /api/admin/menu`, `PATCH /api/admin/menu/[id]` | Admin | List, add, edit, enable or disable menu items |
| `GET /api/delivery/orders` | Delivery | Only orders assigned to the caller |
| `PATCH /api/delivery/orders/[id]/status` | Delivery | Out for Delivery / Delivered on own orders |

Errors are returned as JSON `{ "error": "message" }` with consistent status codes: 400 invalid input, 401 not logged in, 403 wrong role, 404 not found, 409 rule conflict, 500 unexpected (generic message, no internals leaked).

---

## Security and business rules

- **Prices are calculated only on the server.** The browser sends item IDs and quantities; any price sent is ignored. Subtotal, delivery fee (₹40 for delivery, ₹0 for pickup) and total come from the database prices.
- **Validation** on every input: name, 10-digit phone, order type, quantities (1 to 20), address and pincode for delivery, category and price for menu items.
- **Delivery area check:** the pincode must exist in `service_pincodes`.
- **Authentication and roles:** Supabase Auth with hashed passwords. A shared `requireRole()` helper verifies the session and loads the role on every protected route. Pages and API routes are both protected (hiding a button is never the only check). `proxy.js` refreshes the session and redirects logged-out visitors from `/admin` and `/delivery`.
- **Row Level Security** is enabled on every table with **no public policies**. The browser cannot read or write the database directly; only the server (service-role key) can. The service-role key is only used in server files and is not in the browser bundle.
- **Order references** are random 10-character codes (`crypto.randomBytes`), not sequential numbers. The public order endpoint returns only safe fields (no customer name, phone number, delivery address, internal IDs, or staff details).
- **Status rules:** allowed transitions are defined in one place (`lib/orderRules.js`). Delivery orders must pass through Out for Delivery; delivery members can only perform their two moves on orders assigned to them.
- **Payment rule:** every forward move (accept, prepare, ready, assign, deliver) requires `payment_status = paid`. Cancelling is always allowed where the transitions permit it.
- **Payment window:** an unpaid order expires after 10 minutes and is cancelled with a "System (payment timeout)" history entry. Expiry runs lazily when the order or admin list is loaded.
- **Accountability:** every status change stores who made it and when (`changed_by`, `changed_by_label`, `changed_at`).
- **Secrets** live in environment variables. `.env.local` is git-ignored; only `.env.example` (empty values) is committed.
- Rate limiting on the public tracking endpoint is a next hardening step. References are 10 random hex characters.

---

## Payment: how it is simulated, and how a real payment would be verified

**In this prototype** orders start with `payment_status = pending`. The `/pay/[ref]` screen is clearly labelled TEST MODE and calls `POST /api/payments/mock` with `success`, `failed` or `pending`. The endpoint is switched on only when `ENABLE_MOCK_PAYMENT=true`, refuses cancelled or expired orders, and refuses to change an order that is already paid. No real payment data is collected.

**With real Razorpay (not implemented)** the flow would be:
1. The server creates a Razorpay order using the amount **it calculated**, and returns the Razorpay order ID to the browser.
2. The browser opens Razorpay Checkout with only the public **key ID**. The **key secret** stays on the server.
3. After payment Razorpay returns `razorpay_order_id`, `razorpay_payment_id` and `razorpay_signature`.
4. The browser sends those to the server. The server computes an HMAC-SHA256 of `order_id|payment_id` with the key secret and compares it to the signature. Only a match marks the order **paid**.
5. A **webhook** (verified with its own secret) is also registered, so that if the customer closes the browser before returning, the server still learns the final result. **Pending** payments are resolved by the webhook or by fetching the payment from Razorpay's API; **failed** payments leave the order unpaid so the customer can retry until the payment window ends.

**Shiprocket / courier note:** not needed here, because the café delivers with its own staff (assigned internally). For a parcel-based business, a courier integration would be called after an order reaches *Ready*: create a shipment with the courier API, store the tracking ID on the order, and update the status from the courier's webhooks.

---

## Deployment

| Part | Service |
|---|---|
| Frontend and API | **Vercel** (Hobby plan), auto-deploys from the `main` branch on GitHub |
| Database and auth | **Supabase** (free tier) |

**Configuration done**
- Environment variables set in Vercel (project → Settings → Environment Variables). The service-role key is stored as a **Secret**; the public values (`NEXT_PUBLIC_*`) are plain config.
- `NEXT_PUBLIC_SITE_URL` set to the live address, then redeployed (public variables are baked in at build time).
- Supabase **Authentication → URL Configuration**: Site URL set to the live address, with `http://localhost:3000` kept as a redirect URL for development.
- **HTTPS** is automatic on Vercel. **CORS** is not an issue because the pages and the API are served from the same origin.

**Custom domain (not purchased, plan only):** add the domain in Vercel → Domains. At the DNS provider create the records Vercel shows (an `A` record for the apex domain and a `CNAME` for `www`). After DNS propagates, Vercel issues the certificate.

**SSL renewal:** Vercel provisions and renews Let's Encrypt certificates automatically. Maintenance is limited to keeping the DNS records pointing at Vercel and checking for certificate or domain warnings in the Vercel dashboard.

### Investigating a deployment problem

- **500 / 502 error:** open Vercel → Deployments → the deployment → **Logs** (runtime logs) and find the failing request and stack trace. Reproduce the request (browser or `curl`). Check that every environment variable exists in the correct environment (Production vs Preview), then fix and redeploy. A 502 usually means the function crashed or timed out, so check for unhandled errors, slow queries, or a missing variable.
- **Failed API request:** open the browser's Network tab, note the status and response body (`{ "error": ... }`). 401/403 point to the session or role; 400/409 to validation or rules; 500 to server logs. Then reproduce with `curl` and compare local versus production.
- **Database connection failure:** check the Supabase project is not paused, the `NEXT_PUBLIC_SUPABASE_URL` and keys match the project (and the URL has no extra path such as `/rest/v1`), and that the server role still has table privileges. Test the same query in the Supabase SQL Editor, then check Supabase logs.

---

## SEO

**Implemented (customer-facing site)**
- Unique `<title>` and meta description per public page (`/`, `/menu`, `/track`), with a title template
- One `<h1>` per page with a logical heading order, and descriptive URLs (`/menu`, `/track`)
- Mobile-first, responsive layout; readable text (16px+), good contrast, large tap targets
- Image `alt` text on every food photo; images optimised with `next/image` and kept small
- **`/sitemap.xml`** (public pages only) and **`/robots.txt`** (blocks `/admin`, `/delivery`, `/api`, `/cart`, `/pay`, `/order`, `/login` and points to the sitemap)
- **Canonical URLs** on public pages
- `noindex` on private pages (cart, payment, order status, login, admin, delivery)
- **Structured data (JSON-LD):** `CafeOrCoffeeShop` with name, address, phone, opening hours, cuisine and menu link, validated with validator.schema.org (0 errors, 0 warnings). No ratings or reviews are included.
- Lighthouse (mobile) on the live site: **Performance 99, Accessibility 100, Best Practices 100, SEO 100**

> The café name, address and phone are **sample data** for this assessment. A real café would use its verified details, matching its Google Business Profile exactly.

**Next steps in Google Search Console (not done, no domain)**
1. Add a **Domain property** for the café's domain.
2. Copy the **TXT record** Google gives, add it as a `TXT` record at the DNS provider on the root domain, wait for propagation, then click **Verify**.
3. Open **Sitemaps** and submit `sitemap.xml`.
4. Use **URL Inspection** on `/` and `/menu`, check "URL is on Google", and click **Request indexing**. Re-check the Pages report for coverage problems.

**Local search**
- Example phrases: "cafe in Kalamassery", "coffee shop near Rajagiri", "order food online Kalamassery", "best cappuccino Kochi"
- **Google Business Profile:** claim the listing, choose the category *Cafe*, add hours, photos, the menu and the website link, and keep the **name, address and phone (NAP) identical** everywhere: website footer, structured data, Business Profile and social pages. Consistency is a local ranking signal.

---

## Issue I faced and how I solved it

**Symptom:** the first order request returned a 500 error and the server log showed `PGRST125: Invalid path specified in request URL`.

**Investigation:** the error code comes from Supabase's REST layer, so the request was reaching Supabase but the path was wrong. The earlier error (`supabaseUrl is required`) had pointed at `.env.local`, so I printed the variable with `grep` and compared it with the expected format.

**Cause:** `NEXT_PUBLIC_SUPABASE_URL` had been copied with `/rest/v1` on the end. The Supabase client library adds that path itself, so the path was duplicated.

**Fix:** set the URL to end at `.supabase.co`, save, and **restart the dev server** (Next.js only reads `.env.local` at start). A follow-up error (`permission denied for table`) was fixed by granting the `service_role` privileges on the public schema; that grant is now in `supabase/schema.sql` so a clean setup works first time.

---

## Project structure

```
app/                 pages and API route handlers (App Router)
  api/               orders, payments, admin, delivery, me
  menu/ cart/ pay/ order/ track/ login/ admin/ delivery/
components/          UI components (cart, tracker, dashboards, header, footer)
lib/                 supabaseAdmin, auth (requireRole), orderRules, orderExpiry,
                     apiResponse, siteConfig, menu helpers
supabase/            schema.sql, seed.sql
public/menu/         food photos
proxy.js             session refresh and route protection for /admin and /delivery
```

## Known limitations

- Payment is simulated (mock screen); Razorpay is documented, not integrated.
- Payment expiry is checked when orders are loaded, not by a scheduled job. At scale this would be a cron or Supabase scheduled function.
- No email or SMS notifications; status updates are polled every 15 to 20 seconds.
- Custom domain, Search Console and Google Business Profile are documented, not configured (no domain purchased, as instructed).

## Credits

Food photos are free Unsplash photos; photographers are listed in [`CREDITS.md`](CREDITS.md). Built with Next.js, Tailwind CSS and Supabase.
