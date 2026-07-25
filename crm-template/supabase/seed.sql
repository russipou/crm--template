-- Demo data — safe to run against a fresh dev project.
-- Adjust "terminology" and "business_name" per client at onboarding.

update business_settings set
  business_name = 'Marlowe & Sons Butchers',
  primary_color = '#3F6C51',
  currency = 'GBP',
  terminology = '{"stock": "Cuts", "customer": "Customer"}'::jsonb;

insert into suppliers (name, contact_name, email, phone) values
  ('Green Valley Farms', 'Tom Reid', 'tom@greenvalley.co.uk', '01923 555 011'),
  ('Coastal Fisheries Ltd', 'Anna Kwan', 'anna@coastalfish.co.uk', '01923 555 044');

insert into products (sku, name, category, unit, cost_price, sell_price, stock_qty, reorder_level) values
  ('BF-RIB-01', 'Beef Ribeye', 'Beef', 'kg', 9.50, 18.00, 24, 10),
  ('BF-MIN-02', 'Beef Mince (5% fat)', 'Beef', 'kg', 5.20, 9.50, 40, 15),
  ('PK-BEL-01', 'Pork Belly', 'Pork', 'kg', 4.10, 8.20, 6, 10),
  ('CH-BRE-01', 'Chicken Breast', 'Poultry', 'kg', 3.80, 7.00, 32, 12),
  ('LM-SHK-01', 'Lamb Shank', 'Lamb', 'each', 3.20, 6.50, 18, 8);

insert into customers (name, email, phone, tags) values
  ('The Oak & Vine Restaurant', 'orders@oakandvine.co.uk', '01923 555 122', array['wholesale', 'weekly']),
  ('Priya Patel', 'priya.patel@email.com', '07700 900123', array['retail']),
  ('The Fenwick Hotel', 'kitchen@fenwickhotel.co.uk', '01923 555 187', array['wholesale']);
