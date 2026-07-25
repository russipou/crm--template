'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export async function updateSettings(formData: FormData) {
  const supabase = createClient();

  const id = String(formData.get('id') ?? '');
  const business_name = String(formData.get('business_name') ?? '').trim();
  const currency = String(formData.get('currency') ?? 'GBP').trim();
  const stock_label = String(formData.get('stock_label') ?? '').trim() || 'Stock';
  const customer_label = String(formData.get('customer_label') ?? '').trim() || 'Customer';

  if (!id || !business_name) return;

  await supabase
    .from('business_settings')
    .update({
      business_name,
      currency,
      terminology: { stock: stock_label, customer: customer_label },
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  revalidatePath('/settings');
  revalidatePath('/');
  revalidatePath('/inventory');
}
