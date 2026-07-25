import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { TopBar } from '@/components/top-bar';
import { StatTag } from '@/components/stat-tag';
import { StockGauge } from '@/components/stock-gauge';
import { formatCurrency } from '@/lib/types';

export default async function DashboardPage() {
  const supabase = createClient();

  const [{ count: customerCount }, { data: products }, { count: openOrders }, { data: settings }] =
    await Promise.all([
      supabase.from('customers').select('*', { count: 'exact', head: true }),
      supabase.from('products').select('*'),
      supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'open'),
      supabase.from('business_settings').select('currency').single(),
    ]);

  const currency = settings?.currency ?? 'GBP';
  const lowStock = (products ?? []).filter((p) => p.stock_qty <= p.reorder_level);
  const stockValue = (products ?? []).reduce((sum, p) => sum + p.stock_qty * p.cost_price, 0);

  return (
    <>
      <TopBar eyebrow="Overview" title="Today's ledger" />

      <div className="p-8 space-y-8">
        <div className="grid grid-cols-4 gap-4">
          <StatTag label="Customers" value={String(customerCount ?? 0)} />
          <StatTag label="Products tracked" value={String(products?.length ?? 0)} />
          <StatTag
            label="Stock value"
            value={formatCurrency(stockValue, currency)}
            hint="at cost price"
          />
          <StatTag label="Open orders" value={String(openOrders ?? 0)} />
        </div>

        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-line">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-rust-500" />
              <h2 className="font-medium text-sm">Needs reordering</h2>
            </div>
            <Link href="/inventory" className="text-xs text-forest-600 hover:underline">
              View all stock →
            </Link>
          </div>

          {lowStock.length === 0 ? (
            <p className="px-5 py-8 text-sm text-muted text-center">
              Nothing below reorder level. Stock's in good shape.
            </p>
          ) : (
            <table className="w-full">
              <thead>
                <tr>
                  <th className="th-cell">SKU</th>
                  <th className="th-cell">Product</th>
                  <th className="th-cell">Level</th>
                  <th className="th-cell">Reorder at</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((p) => (
                  <tr key={p.id}>
                    <td className="td-cell font-mono text-xs text-muted">{p.sku}</td>
                    <td className="td-cell font-medium">{p.name}</td>
                    <td className="td-cell">
                      <StockGauge qty={p.stock_qty} reorderLevel={p.reorder_level} unit={p.unit} />
                    </td>
                    <td className="td-cell font-mono text-xs text-muted">
                      {p.reorder_level} {p.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
