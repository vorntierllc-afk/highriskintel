import Link from "next/link";

type ActivePage = "dashboard" | "merchants" | "transactions" | "alerts" | "settings";

type HighRiskShellProps = {
  active: ActivePage;
  children: React.ReactNode;
};

export default function HighRiskShell({ active, children }: HighRiskShellProps) {
  const baseNavItem =
    "flex items-center justify-between rounded-lg px-3 py-2 text-xs transition-colors";

  const inactiveNav =
    "text-slate-300 hover:bg-slate-900/60 hover:text-slate-50";

  const isActive = (key: ActivePage) => active === key;

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100 md:flex-row">
      {/* Sidebar */}
      <aside className="flex w-full items-center justify-between border-b border-slate-800 bg-slate-950/90 px-6 py-4 backdrop-blur md:h-screen md:w-64 md:flex-col md:items-start md:justify-between md:border-b-0 md:border-r">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 ring-1 ring-amber-400/60">
            <span className="text-sm font-semibold tracking-tight text-amber-300">
              HR
            </span>
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-slate-50">
              HighRisk<span className="text-amber-300">Intel</span>
            </div>
            <p className="text-xs text-slate-400">Payment Risk Intelligence</p>
          </div>
        </div>

        <nav className="mt-4 hidden w-full flex-1 flex-col gap-1 text-sm md:flex">
          <span className="px-2 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
            Overview
          </span>

          <Link
            href="/"
            className={`${baseNavItem} mt-1 ${
              isActive("dashboard")
                ? "bg-slate-900/80 text-slate-50 ring-1 ring-amber-500/40 shadow-[0_0_0_1px_rgba(15,23,42,1)] font-medium"
                : inactiveNav
            }`}
          >
            <span>Dashboard</span>
            <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
              LIVE
            </span>
          </Link>

          <Link
            href="/merchants"
            className={`${baseNavItem} ${
              isActive("merchants") ? "bg-slate-900/80 text-slate-50" : inactiveNav
            }`}
          >
            <span>Merchants</span>
            <span className="text-[10px] text-slate-500">27</span>
          </Link>

          <Link
            href="/transactions"
            className={`${baseNavItem} ${
              isActive("transactions") ? "bg-slate-900/80 text-slate-50" : inactiveNav
            }`}
          >
            <span>Transactions</span>
            <span className="text-[10px] text-slate-500">48.2k</span>
          </Link>

          <Link
            href="/alerts"
            className={`${baseNavItem} ${
              isActive("alerts") ? "bg-slate-900/80 text-slate-50" : inactiveNav
            }`}
          >
            <span>Alerts</span>
            <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-semibold text-red-300">
              6
            </span>
          </Link>

          <Link
            href="/settings"
            className={`${baseNavItem} mt-4 ${
              isActive("settings") ? "bg-slate-900/80 text-slate-50" : "text-slate-400 hover:bg-slate-900/60 hover:text-slate-50"
            }`}
          >
            <span>Settings</span>
          </Link>
        </nav>

        <div className="hidden w-full flex-col gap-2 border-t border-slate-900 pt-4 text-xs text-slate-400 md:flex">
          <div className="flex items-center justify-between">
            <span>Risk Engine</span>
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
              Healthy
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500">
            Streaming card-not-present activity across all acquiring regions.
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 bg-gradient-to-br from-slate-950 via-slate-950 to-slate-900 px-4 py-5 md:px-8 md:py-7 lg:px-10 lg:py-8">
        {children}
      </main>
    </div>
  );
}

