# StockLedger CRM — resellable template

A generic customer + inventory + orders CRM you clone per client, brand,
and deploy. Built with Next.js (App Router) + Supabase, hosted on Vercel.

**Modules:** Dashboard, Customers, Stock (inventory + movement ledger),
Orders, Suppliers, Settings (per-client customisation).

---

## Design

Theme is a "stockroom ledger" — warm paper background, a serif display
face (Fraunces) for headings, IBM Plex Mono for SKUs/prices/quantities
so numbers read like a real stock sheet, forest green for in-stock,
rust for low-stock. Colours and copy live in Tailwind config + the
`business_settings` table, not hardcoded, so restyling per client is a
config change.

---

## One-time: build environment

```bash
npm install
```

Copy `.env.example` to `.env.local` and fill in a **dev** Supabase
project's keys while you build/test locally.

```bash
npm run dev
```

---

## Per-client rollout (the repeatable process)

This is the loop you'll run for every business you sell to.

### 1. New GitHub repo from this template
- Push this project to GitHub once, then in repo **Settings → Template
  repository**, tick the box.
- For each client: GitHub → "Use this template" → new repo
  (e.g. `crm-marlowe-butchers`). This gives a clean history, no shared
  git baggage between clients.

### 2. New Supabase project
- Create a new project in the Supabase dashboard for this client.
- Run the schema against it:
  ```bash
  npx supabase login
  npx supabase link --project-ref <client-project-ref>
  npx supabase db push        # runs everything in supabase/migrations/
  ```
- Optional demo data: `npx supabase db execute -f supabase/seed.sql`
  (edit the values first — it's meat-shop demo data by default).
- Create the first staff login under **Authentication → Users** in the
  Supabase dashboard, then insert a matching row in `profiles` with
  `role = 'admin'`.

### 3. New Vercel project
- Import the client's GitHub repo in Vercel.
- Add environment variables (Project → Settings → Environment
  Variables), copied from the client's Supabase project (Settings →
  API):
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` (only if you later add admin-only
    server routes — not required for the current pages)
- Deploy. Vercel will auto-redeploy on every push to `main` from now on.

### 4. Brand it for the client
All in `/settings` inside the running app — no code changes needed:
- Business name, currency
- Terminology overrides ("Stock" → "Cuts", "Customer" → "Client", etc.)

For deeper branding (logo, accent colour, fonts), edit:
- `tailwind.config.ts` — colour tokens
- `app/layout.tsx` — fonts
- `business_settings.logo_url` — swap the sidebar wordmark for an
  uploaded logo (Supabase Storage) once you wire that in

### 5. Custom fields per client
`customers.custom_fields` and `products.custom_fields` are JSONB —
add whatever a specific business needs (e.g. "cut type", "warranty
months") without a migration. Render them by editing the relevant
page's form/table — this is the one part that's genuinely bespoke
per client, by design.

---

## Keeping clients up to date with core improvements

Each client repo diverges after "Use this template". To pull later
core fixes into an existing client repo:

```bash
git remote add upstream https://github.com/you/crm-template.git
git fetch upstream
git cherry-pick <commit-sha>   # pick specific fixes, avoid clobbering their customisations
```

---

## Schema overview

| Table              | Purpose                                              |
|---------------------|-------------------------------------------------------|
| `business_settings` | Branding + terminology + feature flags (one row)      |
| `profiles`           | Staff accounts (extends `auth.users`)                |
| `customers`          | Contacts, tags, custom fields                        |
| `suppliers`          | Who you buy stock from                               |
| `products`           | Inventory items, prices, running stock count          |
| `stock_movements`    | Append-only ledger; a trigger keeps `products.stock_qty` in sync |
| `orders` / `order_items` | Sales, linked to customers and products         |

RLS is on for every table: any authenticated staff member has full
access, anonymous users have none. This is deliberately simple because
each deployment is single-tenant (one Supabase project per client) —
see the RLS migration for the note on evolving to true multi-tenant
later if you ever want one shared instance instead.

---

## Extending

- **Multi-line orders / basket UI** — current order flow is one
  product per order for simplicity; extend `orders/actions.ts` to
  accept an array of line items when a client needs it.
- **Logo upload** — wire Supabase Storage to `business_settings.logo_url`
  and swap the text wordmark in `components/sidebar.tsx` for an `<img>`.
- **Reports/export** — CSV export of `stock_movements` or `orders` is a
  natural next module once you have a couple of paying clients asking
  for it.
