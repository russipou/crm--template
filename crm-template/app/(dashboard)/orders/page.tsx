import { Plus } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { TopBar } from '@/components/top-bar';
import { formatCurrency } from '@/lib/types';
import { createOrder, markFulfilled } from './actions';

const STATUS_STYLE: Record<string, string> = {
  open: 'bg-amber-100 text-amber-500',
  fulfilled: 'bg-forest-50 text-forest-600',
  cancelled: 'bg-rust-100 text-rust-500',
};

export default async function OrdersPage() {
  const supabase = createClient();
  const [{ data: orders }, { data: customers }, { data: products }, { data: settings }] =
    await Promise.all([
      supabase
        .from('orders')
        .select('*, customers(name)')
        .order('created_at', { ascending: false }),
      supabase.from('customers').select('id, name').order('name'),
      supabase.from('products').select('id, name, sku, sell_price').order('name'),
      supabase.from('business_settings').select('currency').single(),
    ]);

  const currency = settings?.currency ?? 'GBP';

  return (
    <>
      <TopBar eyebrow={`${orders?.length ?? 0} total`} title="Orders" />

      <div className="p-8 grid grid-cols-3 gap-6">
        <div className="col-span-2 card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th-cell">Order</th>
                <th className="th-cell">Customer</th>
                <th className="th-cell">Total</th>
                <th className="th-cell">Status</th>
                <th className="th-cell"></th>
              </tr>
            </thead>
            <tbody>
              {(orders ?? []).map((o) => (
                <tr key={o.id}>
                  <td className="td-cell font-mono text-xs text-muted">{o.id.slice(0, 8)}</td>
                  <td className="td-cell font-medium">{o.customers?.name ?? 'Walk-in'}</td>
                  <td className="td-cell font-mono text-xs">{formatCurrency(o.total, currency)}</td>
                  <td className="td-cell">
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-tag ${STATUS_STYLE[o.status]}`}
                    >
                      {o.status}
                    </span>
                  </td>
                  <td className="td-cell">
                    {o.status === 'open' && (
                      <form action={markFulfilled}>
                        <input type="hidden" name="order_id" value={o.id} />
                        <button type="submit" className="text-xs text-forest-600 hover:underline">
                          Mark fulfilled
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
              {(orders ?? []).length === 0 && (
                <tr>
                  <td colSpan={5} className="td-cell text-center text-muted py-10">
                    No orders yet — create the first one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <form action={createOrder} className="card p-5 space-y-3 h-fit">
          <h2 className="font-medium text-sm flex items-center gap-1.5 mb-1">
            <Plus size={15} /> Quick order
          </h2>
          <select name="customer_id" className="input-field">
            <option value="">Walk-in customer</option>
            {(customers ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select name="product_id" required className="input-field">
            <option value="">Select product…</option>
            {(products ?? []).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.sku})
              </option>
            ))}
          </select>
          <input
            name="qty"
            type="number"
            step="0.5"
            min="0.5"
            placeholder="Quantity"
            required
            className="input-field"
          />
          <button type="submit" className="btn-primary w-full justify-center">
            Create order
          </button>
          <p className="text-[11px] text-muted">
            Price is pulled from the product's sell price and stock is deducted automatically.
          </p>
        </form>
      </div>
    </>
  );
}
