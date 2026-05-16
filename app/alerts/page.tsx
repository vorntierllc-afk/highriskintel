import HighRiskShell from "../ui/high-risk-shell";

const alerts = [
  {
    id: "ALRT-1042",
    severity: "Critical",
    createdAt: "3 min ago",
    title: "Surge in card testing on BIN cluster 5241**.",
    description:
      "Velocity and amount-pattern rules triggered across 4 merchants; 1.9k attempts blocked, 74 approved.",
  },
  {
    id: "ALRT-1037",
    severity: "Warning",
    createdAt: "11 min ago",
    title: "Dispute ratio trending above 0.75% in EU marketplace.",
    description:
      "Chargeback monitoring thresholds likely to be breached in the next 7–10 days at current run rate.",
  },
  {
    id: "ALRT-1031",
    severity: "Info",
    createdAt: "24 min ago",
    title: "New device fingerprint cluster added to allowlist.",
    description:
      "Cluster approved after manual review; originating from enterprise SAAS rollout across 3 regions.",
  },
  {
    id: "ALRT-1024",
    severity: "Warning",
    createdAt: "42 min ago",
    title: "Refund rate spike on Cinder Gaming Labs.",
    description:
      "Refunds 2.1x above trailing 30-day baseline; consider enabling additional KYC friction for high-value stakes.",
  },
  {
    id: "ALRT-1018",
    severity: "Info",
    createdAt: "58 min ago",
    title: "Scheduled ruleset deployment window opens in 2 hours.",
    description:
      "Targeting card-not-present fraud models for travel & ticketing with updated issuer feedback loops.",
  },
];

function severityStyles(severity: string) {
  if (severity === "Critical") {
    return {
      badge:
        "bg-red-500/20 text-red-100 ring-red-500/60",
      card: "border-red-500/50 bg-red-500/10",
    };
  }
  if (severity === "Warning") {
    return {
      badge:
        "bg-amber-500/20 text-amber-100 ring-amber-500/60",
      card: "border-amber-500/40 bg-amber-500/10",
    };
  }
  return {
    badge:
      "bg-sky-500/20 text-sky-100 ring-sky-500/60",
    card: "border-sky-500/40 bg-sky-500/10",
  };
}

export default function AlertsPage() {
  return (
    <HighRiskShell active="alerts">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-slate-50 sm:text-xl">
            Alerts
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Consolidated feed of model-driven alerts across merchants, issuers,
            and geographies.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/60 px-3 py-1.5 text-[11px] text-slate-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>6 active · 21 resolved in last 24h</span>
          </div>
        </div>
      </header>

      <section className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] xl:gap-6">
        <div className="space-y-3">
          {alerts.map((a) => {
            const styles = severityStyles(a.severity);
            return (
              <article
                key={a.id}
                className={`rounded-2xl border px-4 py-3.5 text-xs shadow-[0_0_0_1px_rgba(15,23,42,1)] sm:px-5 sm:py-4 ${styles.card}`}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${styles.badge}`}
                    >
                      {a.severity}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {a.id}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {a.createdAt}
                  </span>
                </div>
                <h2 className="mt-2 text-[13px] font-medium text-slate-50">
                  {a.title}
                </h2>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-200/90">
                  {a.description}
                </p>
              </article>
            );
          })}
        </div>

        <aside className="space-y-3 rounded-2xl border border-slate-800/90 bg-slate-950/90 p-4 text-xs text-slate-300 shadow-[0_0_0_1px_rgba(15,23,42,1)] sm:p-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
              Routing
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
              Alerts are deduplicated per merchant, issuer, and rule family.
              Severe alerts can be configured to page on-call risk analysts.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
              Examples
            </p>
            <ul className="mt-2 space-y-1.5 text-[11px] text-slate-400">
              <li>• Card testing spikes by BIN or issuer.</li>
              <li>• Dispute ratio thresholds breached by MCC.</li>
              <li>• Refund cascades after product changes.</li>
              <li>• Geo velocity anomalies and IP clustering.</li>
            </ul>
          </div>
        </aside>
      </section>
    </HighRiskShell>
  );
}

