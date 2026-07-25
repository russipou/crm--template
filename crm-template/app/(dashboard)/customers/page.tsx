import { Plus } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { TopBar } from '@/components/top-bar';
import { addCustomer } from './actions';

export default async function CustomersPage() {
  const supabase = createClient();
  const { data: customers } = await supabase
    .from('customers')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <>
      <TopBar eyebrow={`${customers?.length ?? 0} on file`} title="Customers" />

      <div className="p-8 grid grid-cols-3 gap-6">
        <div className="col-span-2 card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th-cell">Name</th>
                <th className="th-cell">Contact</th>
                <th className="th-cell">Tags</th>
                <th className="th-cell">Added</th>
              </tr>
            </thead>
            <tbody>
              {(customers ?? []).map((c) => (
                <tr key={c.id}>
                  <td className="td-cell font-medium">{c.name}</td>
                  <td className="td-cell text-muted">
                    {c.email && <div>{c.email}</div>}
                    {c.phone && <div className="font-mono text-xs">{c.phone}</div>}
                  </td>
                  <td className="td-cell">
                    <div className="flex flex-wrap gap-1">
                      {(c.tags ?? []).map((tag: string) => (
                        <span
                          key={tag}
                          className="text-[11px] bg-forest-50 text-forest-700 px-2 py-0.5 rounded-tag"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="td-cell text-xs text-muted">
                    {new Date(c.created_at).toLocaleDateString('en-GB')}
                  </td>
                </tr>
              ))}
              {(customers ?? []).length === 0 && (
                <tr>
                  <td colSpan={4} className="td-cell text-center text-muted py-10">
                    No customers yet — add the first one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <form action={addCustomer} className="card p-5 space-y-3 h-fit">
          <h2 className="font-medium text-sm flex items-center gap-1.5 mb-1">
            <Plus size={15} /> Add customer
          </h2>
          <input name="name" required placeholder="Full name" className="input-field" />
          <input name="email" type="email" placeholder="Email" className="input-field" />
          <input name="phone" placeholder="Phone" className="input-field" />
          <input name="address" placeholder="Address" className="input-field" />
          <input name="tags" placeholder="Tags (comma separated)" className="input-field" />
          <button type="submit" className="btn-primary w-full justify-center">
            Save customer
          </button>
        </form>
      </div>
    </>
  );
}
