import { Plus } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { TopBar } from '@/components/top-bar';
import { addSupplier } from './actions';

export default async function SuppliersPage() {
  const supabase = createClient();
  const { data: suppliers } = await supabase
    .from('suppliers')
    .select('*')
    .order('name');

  return (
    <>
      <TopBar eyebrow={`${suppliers?.length ?? 0} on file`} title="Suppliers" />

      <div className="p-8 grid grid-cols-3 gap-6">
        <div className="col-span-2 card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th-cell">Supplier</th>
                <th className="th-cell">Contact</th>
                <th className="th-cell">Email / phone</th>
              </tr>
            </thead>
            <tbody>
              {(suppliers ?? []).map((s) => (
                <tr key={s.id}>
                  <td className="td-cell font-medium">{s.name}</td>
                  <td className="td-cell text-muted">{s.contact_name ?? '—'}</td>
                  <td className="td-cell text-muted">
                    {s.email && <div>{s.email}</div>}
                    {s.phone && <div className="font-mono text-xs">{s.phone}</div>}
                  </td>
                </tr>
              ))}
              {(suppliers ?? []).length === 0 && (
                <tr>
                  <td colSpan={3} className="td-cell text-center text-muted py-10">
                    No suppliers yet — add the first one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <form action={addSupplier} className="card p-5 space-y-3 h-fit">
          <h2 className="font-medium text-sm flex items-center gap-1.5 mb-1">
            <Plus size={15} /> Add supplier
          </h2>
          <input name="name" required placeholder="Company name" className="input-field" />
          <input name="contact_name" placeholder="Contact name" className="input-field" />
          <input name="email" type="email" placeholder="Email" className="input-field" />
          <input name="phone" placeholder="Phone" className="input-field" />
          <button type="submit" className="btn-primary w-full justify-center">
            Save supplier
          </button>
        </form>
      </div>
    </>
  );
}
