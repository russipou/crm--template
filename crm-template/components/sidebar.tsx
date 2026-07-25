'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Boxes,
  ClipboardList,
  Truck,
  Settings,
} from 'lucide-react';

const NAV = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/customers', label: 'Customers', icon: Users },
  { href: '/inventory', label: 'Stock', icon: Boxes },
  { href: '/orders', label: 'Orders', icon: ClipboardList },
  { href: '/suppliers', label: 'Suppliers', icon: Truck },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ businessName }: { businessName: string }) {
  const pathname = usePathname();

  return (
    <aside className="w-60 shrink-0 h-screen sticky top-0 border-r border-line bg-surface flex flex-col">
      <div className="px-5 py-6 border-b border-line">
        <p className="font-display italic text-lg leading-tight text-ink">{businessName}</p>
        <p className="text-[11px] uppercase tracking-widest text-muted mt-1">Ledger</p>
      </div>

      <nav className="flex-1 py-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`relative flex items-center gap-3 mx-2 my-0.5 px-3 py-2 rounded-tag text-sm transition-colors ${
                active
                  ? 'bg-forest-50 text-forest-700 font-medium'
                  : 'text-ink/70 hover:bg-paper'
              }`}
            >
              {active && (
                <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-forest-500 -ml-2" />
              )}
              <Icon size={17} strokeWidth={1.75} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-5 py-4 border-t border-line">
        <p className="text-[11px] text-muted">StockLedger CRM · v0.1</p>
      </div>
    </aside>
  );
}
