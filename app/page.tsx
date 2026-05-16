import HighRiskShell from "./ui/high-risk-shell";
import { prisma } from "../lib/prisma";
import { getCurrentMerchantId } from "../lib/auth";

async function getDashboardMetrics() {
  const merchantId = await getCurrentMerchantId();
  if (merchantId == null) {
    return null;
  }

  const metric = await prisma.metric.findFirst({
    where: { merchantId },
    orderBy: { updatedAt: "desc" },
  });

  return metric;
}

export default async function Home() {
  const metric = await getDashboardMetrics();

  const riskScore = metric?.riskScore ?? 76;
  const authorizationRate = metric?.authorizationRate ?? 94.3;
  const disputeRatio = metric?.disputeRatio ?? 0.68;
  const refundRate = metric?.refundRate ?? 1.9;

  return (
    <HighRiskShell active="dashboard">
      {/* Top bar */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-slate-50 sm:text-xl">
            Global Risk Overview
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Monitoring authorization quality, disputes, and refunds in real
            time.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/60 px-3 py-1.5 text-[11px] text-slate-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Last updated &lt; 30s</span>
          </div>
          <button className="hidden rounded-full border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-[11px] font-medium text-slate-100 shadow-sm hover:border-amber-500/60 hover:text-amber-200 sm:inline-flex">
            Export report
          </button>
        </div>
      </header>

      <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.1fr)] xl:gap-7">
        {/* Metrics column */}
        <div className="space-y-6 xl:space-y-7">
          {/* Risk score */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-950/90 p-5 shadow-[0_0_0_1px_rgba(15,23,42,1)] sm:p-6">
            <div className="pointer-events-none absolute inset-0 opacity-60">
              <div className="absolute -left-24 top-10 h-44 w-44 rounded-full bg-amber-500/10 blur-3xl" />
              <div className="absolute right-0 top-20 h-40 w-40 rounded-full bg-sky-500/5 blur-3xl" />
            </div>
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
                  Overall Risk Score
                </p>
                <div className="mt-3 flex items-end gap-3">
                  <p className="text-5xl font-semibold tracking-tight text-amber-300 sm:text-6xl">
                    {riskScore}
                  </p>
                  <span className="mb-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-200 ring-1 ring-amber-500/60">
                    Elevated
                  </span>
                </div>
                <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-400 sm:text-[13px]">
                  Higher-than-normal fraud pressure concentrated in card-not-present
                  traffic from North America and Western Europe.
                </p>
              </div>

              <div className="flex w-full flex-col gap-3 sm:w-56">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Risk band</span>
                  <span className="font-medium text-slate-100">Medium–High</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-900/80 ring-1 ring-slate-800">
                  <div className="h-full w-[76%] bg-gradient-to-r from-emerald-400 via-amber-400 to-red-500" />
                </div>
                <div className="flex justify-between text-[10px] uppercase tracking-wide text-slate-500">
                  <span>Low</span>
                  <span>Guarded</span>
                  <span>Elevated</span>
                  <span>Severe</span>
                </div>
              </div>
            </div>
          </div>

          {/* KPI cards */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex flex-col justify-between rounded-2xl border border-slate-800/80 bg-slate-950/80 p-4 shadow-[0_0_0_1px_rgba(15,23,42,1)]">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
                  Authorization Rate
                </p>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  +1.2pts
                </span>
              </div>
                <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-50">
                  {authorizationRate.toFixed(1)}
                  <span className="text-base text-slate-400">%</span>
                </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                Healthy approval rates across major issuers and regions.
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-800/80 bg-slate-950/80 p-4 shadow-[0_0_0_1px_rgba(15,23,42,1)]">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
                  Dispute Ratio
                </p>
                <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-semibold text-red-300">
                  -0.08pts
                </span>
              </div>
                <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-50">
                  {disputeRatio.toFixed(2)}
                  <span className="text-base text-slate-400">%</span>
                </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                Slightly above network thresholds in digital goods segments.
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-800/80 bg-slate-950/80 p-4 shadow-[0_0_0_1px_rgba(15,23,42,1)]">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
                  Refund Rate
                </p>
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                  Stable
                </span>
              </div>
                <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-50">
                  {refundRate.toFixed(1)}
                  <span className="text-base text-slate-400">%</span>
                </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                Refunds concentrated in two enterprise merchants under review.
              </p>
            </div>
          </div>
        </div>

        {/* Alerts column */}
        <aside className="flex flex-col rounded-2xl border border-slate-800/90 bg-slate-950/90 p-4 shadow-[0_0_0_1px_rgba(15,23,42,1)] sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
                Alert Feed
              </p>
              <p className="mt-1 text-sm font-medium text-slate-100">
                6 active items
              </p>
            </div>
            <button className="rounded-full border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 text-[11px] font-medium text-slate-100 hover:border-amber-500/60 hover:text-amber-200">
              View rules
            </button>
          </div>

          <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1 text-xs">
            <div className="rounded-xl border border-red-500/50 bg-red-500/10 px-3 py-2.5">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-red-200">
                  Critical
                </span>
                <span className="text-[10px] text-red-100/80">3 min ago</span>
              </div>
              <p className="mt-1.5 text-[13px] font-medium text-red-50">
                Surge in card testing on BIN cluster 5241**.
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-red-100/80">
                Velocity rules triggered across 4 merchants; 1.9k attempts blocked, 74
                approved.
              </p>
            </div>

            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2.5">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-100">
                  Warning
                </span>
                <span className="text-[10px] text-amber-100/80">11 min ago</span>
              </div>
              <p className="mt-1.5 text-[13px] font-medium text-amber-50">
                Dispute ratio trending above 0.75% in EU marketplace.
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-amber-100/85">
                Enable stepped-up verification for repeat buyers with low tenure.
              </p>
            </div>

            <div className="rounded-xl border border-sky-500/40 bg-sky-500/10 px-3 py-2.5">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-100">
                  Info
                </span>
                <span className="text-[10px] text-sky-100/80">24 min ago</span>
              </div>
              <p className="mt-1.5 text-[13px] font-medium text-sky-50">
                New device fingerprint cluster added to allowlist.
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-sky-100/85">
                Approved after manual review; associated with enterprise SAAS tenant
                onboarding.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-200">
                  Notice
                </span>
                <span className="text-[10px] text-slate-500">58 min ago</span>
              </div>
              <p className="mt-1.5 text-[13px] font-medium text-slate-100">
                Scheduled ruleset deployment window opens in 2 hours.
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                Impact: Card-not-present fraud models for travel &amp; ticketing.
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500">
            <span>Alerts are deduplicated per merchant and issuer.</span>
            <button className="text-[11px] font-medium text-amber-200 hover:text-amber-100">
              Open live view
            </button>
          </div>
        </aside>
      </section>
    </HighRiskShell>
  );
}
