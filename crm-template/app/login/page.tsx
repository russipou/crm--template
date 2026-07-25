import { login } from './actions';

export default function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <p className="font-display italic text-2xl text-ink">StockLedger</p>
          <p className="text-xs uppercase tracking-widest text-muted mt-1">Staff sign in</p>
        </div>

        <form action={login} className="card p-6 space-y-4">
          {searchParams.error && (
            <div className="bg-rust-100 border border-rust-400/30 text-rust-600 text-sm rounded-tag px-3 py-2">
              {searchParams.error}
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-muted block mb-1.5" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="input-field"
              placeholder="you@business.co.uk"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-muted block mb-1.5" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="input-field"
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn-primary w-full justify-center">
            Sign in
          </button>
        </form>

        <p className="text-xs text-muted text-center mt-6">
          Staff accounts are created in Supabase Auth by an admin.
        </p>
      </div>
    </div>
  );
}
