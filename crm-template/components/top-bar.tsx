import { LogOut } from 'lucide-react';
import { signOut } from '@/app/(dashboard)/actions';

export function TopBar({ title, eyebrow }: { title: string; eyebrow?: string }) {
  return (
    <div className="flex items-center justify-between px-8 py-6 border-b border-line bg-paper">
      <div>
        {eyebrow && (
          <p className="text-[11px] uppercase tracking-widest text-muted mb-1">{eyebrow}</p>
        )}
        <h1 className="font-display text-2xl text-ink">{title}</h1>
      </div>
      <form action={signOut}>
        <button
          type="submit"
          className="flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors"
        >
          <LogOut size={15} />
          Sign out
        </button>
      </form>
    </div>
  );
}
