import { createClient } from '@/lib/supabase/server';
import { TopBar } from '@/components/top-bar';
import { updateSettings } from './actions';

export default async function SettingsPage() {
  const supabase = createClient();
  const { data: settings } = await supabase.from('business_settings').select('*').single();

  const terminology = (settings?.terminology as Record<string, string>) ?? {};

  return (
    <>
      <TopBar eyebrow="Per-client customisation" title="Settings" />

      <div className="p-8 max-w-lg">
        <form action={updateSettings} className="card p-6 space-y-4">
          <input type="hidden" name="id" value={settings?.id} />

          <div>
            <label className="text-xs font-medium text-muted block mb-1.5">Business name</label>
            <input
              name="business_name"
              defaultValue={settings?.business_name}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="text-xs font-medium text-muted block mb-1.5">Currency code</label>
            <input
              name="currency"
              defaultValue={settings?.currency}
              placeholder="GBP"
              className="input-field font-mono"
            />
          </div>

          <div className="pt-2 border-t border-line">
            <p className="text-xs font-medium text-muted mb-3">
              Terminology — relabel these without touching code
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted block mb-1.5">"Stock" label</label>
                <input
                  name="stock_label"
                  defaultValue={terminology.stock ?? 'Stock'}
                  placeholder="e.g. Cuts, Parts, Bottles"
                  className="input-field"
                />
              </div>
              <div>
                <label className="text-xs text-muted block mb-1.5">"Customer" label</label>
                <input
                  name="customer_label"
                  defaultValue={terminology.customer ?? 'Customer'}
                  placeholder="e.g. Client, Guest, Account"
                  className="input-field"
                />
              </div>
            </div>
          </div>

          <button type="submit" className="btn-primary w-full justify-center">
            Save settings
          </button>
        </form>

        <p className="text-xs text-muted mt-4">
          This is the layer you edit per client at onboarding — logo, colour, currency, and
          field labels — without forking the codebase.
        </p>
      </div>
    </>
  );
}
