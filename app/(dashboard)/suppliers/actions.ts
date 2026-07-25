'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export async function addSupplier(formData: FormData) {
  const supabase = createClient();

  const name = String(formData.get('name') ?? '').trim();
  const contact_name = String(formData.get('contact_name') ?? '').trim() || null;
  const email = String(formData.get('email') ?? '').trim() || null;
  const phone = String(formData.get('phone') ?? '').trim() || null;

  if (!name) return;

  await supabase.from('suppliers').insert({ name, contact_name, email, phone });

  revalidatePath('/suppliers');
}
