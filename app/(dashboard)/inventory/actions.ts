'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export async function addProduct(formData: FormData) {
  const supabase = createClient();

  const sku = String(formData.get('sku') ?? '').trim();
  const name = String(formData.get('name') ?? '').trim();
  const category = String(formData.get('category') ?? '').trim() || null;
  const unit = String(formData.get('unit') ?? 'each').trim();
  const cost_price = Number(formData.get('cost_price') ?? 0);
  const sell_price = Number(formData.get('sell_price') ?? 0);
  const stock_qty = Number(formData.get('stock_qty') ?? 0);
  const reorder_level = Number(formData.get('reorder_level') ?? 0);

  if (!sku || !name) return;

  await supabase.from('products').insert({
    sku,
    name,
    category,
    unit,
    cost_price,
    sell_price,
    stock_qty,
    reorder_level,
  });

  revalidatePath('/inventory');
}

export async function adjustStock(formData: FormData) {
  const supabase = createClient();

  const product_id = String(formData.get('product_id') ?? '');
  const direction = String(formData.get('direction') ?? 'in');
  const amount = Math.abs(Number(formData.get('amount') ?? 0));
  const reason = String(formData.get('reason') ?? 'adjustment');
  const note = String(formData.get('note') ?? '').trim() || null;

  if (!product_id || !amount) return;

  const change_qty = direction === 'out' ? -amount : amount;

  await supabase.from('stock_movements').insert({
    product_id,
    change_qty,
    reason,
    note,
  });

  revalidatePath('/inventory');
}
