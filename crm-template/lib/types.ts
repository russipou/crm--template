export type BusinessSettings = {
  id: string;
  business_name: string;
  logo_url: string | null;
  primary_color: string;
  currency: string;
  terminology: Record<string, string>;
  modules: Record<string, boolean>;
};

export type Supplier = {
  id: string;
  name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  notes: string | null;
  created_at: string;
};

export type Customer = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  tags: string[];
  custom_fields: Record<string, unknown>;
  created_at: string;
};

export type Product = {
  id: string;
  sku: string;
  name: string;
  category: string | null;
  unit: string;
  cost_price: number;
  sell_price: number;
  stock_qty: number;
  reorder_level: number;
  supplier_id: string | null;
  custom_fields: Record<string, unknown>;
  created_at: string;
};

export type StockMovement = {
  id: string;
  product_id: string;
  change_qty: number;
  reason: 'purchase' | 'sale' | 'adjustment' | 'waste' | 'return';
  note: string | null;
  created_at: string;
};

export type OrderStatus = 'open' | 'fulfilled' | 'cancelled';

export type Order = {
  id: string;
  customer_id: string | null;
  status: OrderStatus;
  total: number;
  created_at: string;
  customers?: { name: string } | null;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string;
  qty: number;
  unit_price: number;
};

export function formatCurrency(amount: number, currency = 'GBP') {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(amount);
}
