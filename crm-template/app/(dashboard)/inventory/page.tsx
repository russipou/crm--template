import { Plus, Minus } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { TopBar } from '@/components/top-bar';
import { StockGauge } from '@/components/stock-gauge';
import { formatCurrency } from '@/lib/types';
import { addProduct, adjustStock } from './actions';

export default async function InventoryPage() {
  const supabase = createClient();
  const [{ data: products }, { data: settings }] = await Promise.all([
    supabase.from('products').select('*').order('name'),
    supabase.from('business_settings').select('currency, terminology').single(),
  ]);

  const currency = settings?.currency ?? 'GBP';
  const stockLabel = (settings?.terminology as Record<string, string>)?.stock ?? 'Stock';

  return (
    <>
      <TopBar eyebrow={`${products?.length ?? 0} items tracked`} title={stockLabel} />

      <div className="p-8 grid grid-cols-3 gap-6">
        <div className="col-span-2 card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th-cell">SKU</th>
                <th className="th-cell">Product</th>
                <th className="th-cell">Level</th>
                <th className="th-cell">Sell price</th>
                <th className="th-cell">Quick adjust</th>
              </tr>
            </thead>
            <tbody>
              {(products ?? []).map((p) => (
                <tr key={p.id}>
                  <td className="td-cell font-mono text-xs text-muted">{p.sku}</td>
                  <td className="td-cell">
                    <div className="font-medium">{p.name}</div>
                    {p.category && <div className="text-xs text-muted">{p.category}</div>}
                  </td>
                  <td className="td-cell">
                    <StockGauge qty={p.stock_qty} reorderLevel={p.reorder_level} unit={p.unit} />
                  </td>
                  <td className="td-cell font-mono text-xs">
                    {formatCurrency(p.sell_price, currency)}
                  </td>
                  <td className="td-cell">
                    <form action={adjustStock} className="flex items-center gap-1.5">
                      <input type="hidden" name="product_id" value={p.id} />
                      <input type="hidden" name="reason" value="adjustment" />
                      <input
                        name="amount"
                        type="number"
                        min={0}
                        step="0.5"
                        defaultValue={1}
                        className="w-16 bg-paper border border-line rounded-tag px-2 py-1 text-xs font-mono"
                      />
                      <button
                        type="submit"
                        name="direction"
                        value="in"
                        className="p-1.5 rounded-tag bg-forest-50 text-forest-600 hover:bg-forest-100"
                        title="Stock in"
                      >
                        <Plus size={13} />
                      </button>
                      <button
                        type="submit"
                        name="direction"
                        value="out"
                        className="p-1.5 rounded-tag bg-rust-100 text-rust-500 hover:bg-rust-100/70"
                        title="Stock out"
                      >
                        <Minus size={13} />
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
              {(products ?? []).length === 0 && (
                <tr>
                  <td colSpan={5} className="td-cell text-center text-muted py-10">
                    No products yet — add the first one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <form action={addProduct} className="card p-5 space-y-3 h-fit">
          <h2 className="font-medium text-sm flex items-center gap-1.5 mb-1">
            <Plus size={15} /> Add product
          </h2>
          <input name="sku" required placeholder="SKU (e.g. BF-RIB-01)" className="input-field font-mono" />
          <input name="name" required placeholder="Product name" className="input-field" />
          <input name="category" placeholder="Category" className="input-field" />
          <div className="grid grid-cols-2 gap-2">
            <input name="unit" placeholder="Unit (kg, each...)" defaultValue="each" className="input-field" />
            <input
              name="stock_qty"
              type="number"
              step="0.5"
              placeholder="Starting stock"
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              name="cost_price"
              type="number"
              step="0.01"
              placeholder="Cost price"
              className="input-field"
            />
            <input
              name="sell_price"
              type="number"
              step="0.01"
              placeholder="Sell price"
              className="input-field"
            />
          </div>
          <input
            name="reorder_level"
            type="number"
            step="0.5"
            placeholder="Reorder level"
            className="input-field"
          />
          <button type="submit" className="btn-primary w-full justify-center">
            Save product
          </button>
        </form>
      </div>
    </>
  );
}
