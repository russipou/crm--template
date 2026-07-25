-- Row Level Security
-- This template is single-tenant per deployment (one Supabase project
-- per client), so the rule is simple: any authenticated staff member
-- can read/write; anonymous visitors get nothing. Keeping RLS on from
-- day one means moving to true multi-tenant later is a policy change,
-- not a rewrite.

alter table profiles enable row level security;
alter table business_settings enable row level security;
alter table suppliers enable row level security;
alter table customers enable row level security;
alter table products enable row level security;
alter table stock_movements enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

-- profiles: a user can read everyone's profile (for staff-picker UI)
-- but only edit their own
drop policy if exists "profiles_select" on profiles;
create policy "profiles_select" on profiles for select
  using (auth.role() = 'authenticated');

drop policy if exists "profiles_update_self" on profiles;
create policy "profiles_update_self" on profiles for update
  using (auth.uid() = id);

drop policy if exists "profiles_insert_self" on profiles;
create policy "profiles_insert_self" on profiles for insert
  with check (auth.uid() = id);

-- everything else: full CRUD for any authenticated staff member
do $$
declare
  t text;
begin
  foreach t in array array[
    'business_settings', 'suppliers', 'customers',
    'products', 'stock_movements', 'orders', 'order_items'
  ]
  loop
    execute format('drop policy if exists "%s_all_authenticated" on %I;', t, t);
    execute format(
      'create policy "%s_all_authenticated" on %I for all using (auth.role() = %L) with check (auth.role() = %L);',
      t, t, 'authenticated', 'authenticated'
    );
  end loop;
end $$;
