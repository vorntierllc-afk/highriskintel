import HighRiskShell from "../ui/high-risk-shell";
import StripeKeyForm from "../ui/stripe-key-form";

export default function SettingsPage() {
  return (
    <HighRiskShell active="settings">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-slate-50 sm:text-xl">
            Settings
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Connect data sources and control how HighRiskIntel evaluates your
            payment traffic.
          </p>
        </div>
      </header>

      <section className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] xl:gap-6">
        <StripeKeyForm />

        <aside className="space-y-3 rounded-2xl border border-slate-800/90 bg-slate-950/90 p-4 text-xs text-slate-300 shadow-[0_0_0_1px_rgba(15,23,42,1)] sm:p-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
              Stripe integration
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
              HighRiskIntel reads disputes, balance transactions, and charge
              events from Stripe to compute dispute ratios, refund rates, and
              issuer feedback loops.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
              Recommended practice
            </p>
            <ul className="mt-2 space-y-1.5 text-[11px] text-slate-400">
              <li>• Use restricted keys per environment (dev / staging / prod).</li>
              <li>• Limit access to read-only scopes where possible.</li>
              <li>• Rotate keys regularly and revoke unused credentials.</li>
            </ul>
          </div>
        </aside>
      </section>
    </HighRiskShell>
  );
}

