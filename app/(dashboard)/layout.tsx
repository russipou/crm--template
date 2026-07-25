import { Sidebar } from '@/components/sidebar';
import { createClient } from '@/lib/supabase/server';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const { data: settings } = await supabase
    .from('business_settings')
    .select('business_name')
    .single();

  return (
    <div className="flex min-h-screen bg-paper">
      <Sidebar businessName={settings?.business_name ?? 'My Business'} />
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}
