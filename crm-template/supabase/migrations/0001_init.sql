-- StockLedger CRM — core schema
-- Single-tenant per deployment: one Supabase project per client.
-- Run this against a fresh Supabase project via `supabase db push`
-- or paste into the SQL editor in the dashboard.

create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────────────────────
-- profiles: one row per staff login (extends auth.users)
-- ─────────────────────────────────────────────────────────
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'staff' check (role in ('admin', 'staff')),
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────
-- business_settings: the customisation layer for reselling.
-- One row per deployment. Controls branding + terminology
-- so the same codebase can be relabelled per client without
-- touching code.
-- ─────────────────────────────────────────────────────────
create table if not exists business_settings (
  id uuid primary key default uuid_generate_v4(),
  business_name text not null default 'My Business',
  logo_url text,
  primary_color text not null default '#3F6C51',
  currency text not null default 'GBP',
  -- terminology overrides, e.g. {"stock": "Cuts", "customer": "Client"}
  terminology jsonb not null default '{}'::jsonb,
  -- feature flags, e.g. {"suppliers": true, "orders": true}
  modules jsonb not null default '{"suppliers": true, "orders": true, "inventory": true}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────
-- suppliers
-- ─────────────────────────────────────────────────────────
create table if not exists suppliers (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  contact_name text,
  email text,
  phone text,
  notes text,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────
-- customers
-- custom_fields lets each client add fields (e.g. "cut preference",
-- "warranty tier") without a schema change.
-- ─────────────────────────────────────────────────────────
create table if not exists customers (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text,
  phone text,
  address text,
  tags text[] not null default '{}',
  custom_fields jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────
-- products (inventory items)
-- ─────────────────────────────────────────────────────────
create table if not exists products (
  id uuid primary key default uuid_generate_v4(),
  sku text not null unique,
  name text not null,
  category text,
  unit text not null default 'each', -- e.g. each, kg, box, litre
  cost_price numeric(12,2) not null default 0,
  sell_price numeric(12,2) not null default 0,
  stock_qty numeric(12,2) not null default 0,
  reorder_level numeric(12,2) not null default 0,
  supplier_id uuid references suppliers(id) on delete set null,
  custom_fields jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists products_sku_idx on products (sku);
create index if not exists products_category_idx on products (category);

-- ─────────────────────────────────────────────────────────
-- stock_movements: append-only ledger of every stock change.
-- products.stock_qty is a running cache kept in sync by trigger.
-- ─────────────────────────────────────────────────────────
create table if not exists stock_movements (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references products(id) on delete cascade,
  change_qty numeric(12,2) not null, -- positive = in, negative = out
  reason text not null check (reason in ('purchase', 'sale', 'adjustment', 'waste', 'return')),
  note text,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create index if not exists stock_movements_product_idx on stock_movements (product_id, created_at desc);

-- keep products.stock_qty in sync with the ledger
create or replace function apply_stock_movement()
returns trigger as $$
begin
  update products
    set stock_qty = stock_qty + new.change_qty
    where id = new.product_id;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_apply_stock_movement on stock_movements;
create trigger trg_apply_stock_movement
  after insert on stock_movements
  for each row execute function apply_stock_movement();

-- ─────────────────────────────────────────────────────────
-- orders + order_items
-- ─────────────────────────────────────────────────────────
create table if not exists orders (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid references customers(id) on delete set null,
  status text not null default 'open' check (status in ('open', 'fulfilled', 'cancelled')),
  total numeric(12,2) not null default 0,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null references products(id),
  qty numeric(12,2) not null,
  unit_price numeric(12,2) not null
);

create index if not exists orders_customer_idx on orders (customer_id);
create index if not exists order_items_order_idx on order_items (order_id);

-- seed a default settings row so the app always has one to read
insert into business_settings (business_name)
  select 'My Business'
  where not exists (select 1 from business_settings);
