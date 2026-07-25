'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

// Creates a single-line order: pick a customer + product + quantity.
// Kept intentionally simple for v1 — extend to multi-line baskets
// once a client needs it.
export async function createOrder(formData: FormData) {
  const supabase = createClient();

  const customer_id = String(formData.get('customer_id') ?? '') || null;
  const product_id = String(formData.get('product_id') ?? '');
  const qty = Number(formData.get('qty') ?? 0);

  if (!product_id || qty <= 0) return;

  const { data: product } = await supabase
    .from('products')
    .select('sell_price')
    .eq('id', product_id)
    .single();

  const unit_price = product?.sell_price ?? 0;
  const total = unit_price * qty;

  const { data: order } = await supabase
    .from('orders')
    .insert({ customer_id, status: 'open', total })
    .select()
    .single();

  if (!order) return;

  await supabase.from('order_items').insert({
    order_id: order.id,
    product_id,
    qty,
    unit_price,
  });

  await supabase.from('stock_movements').insert({
    product_id,
    change_qty: -qty,
    reason: 'sale',
    note: `Order ${order.id.slice(0, 8)}`,
  });

  revalidatePath('/orders');
  revalidatePath('/inventory');
}

export async function markFulfilled(formData: FormData) {
  const supabase = createClient();
  const order_id = String(formData.get('order_id') ?? '');
  if (!order_id) return;

  await supabase.from('orders').update({ status: 'fulfilled' }).eq('id', order_id);
  revalidatePath('/orders');
}
