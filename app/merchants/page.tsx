import HighRiskShell from "../ui/high-risk-shell";

const merchants = [
  {
    name: "Nova Digital GmbH",
    volume: "$3.2M",
    disputeRatio: "0.82%",
    riskScore: 78,
    band: "Elevated",
  },
  {
    name: "Atlas Marketplaces EU",
    volume: "$5.7M",
    disputeRatio: "0.64%",
    riskScore: 72,
    band: "Guarded",
  },
  {
    name: "Velocity Rideshare US",
    volume: "$2.1M",
    disputeRatio: "0.93%",
    riskScore: 81,
    band: "High",
  },
  {
    name: "Aurora Streaming",
    volume: "$4.4M",
    disputeRatio: "0.55%",
    riskScore: 69,
    band: "Guarded",
  },
  {
    name: "Cinder Gaming Labs",
    volume: "$1.3M",
    disputeRatio: "1.14%",
    riskScore: 88,
    band: "Severe",
  },
];

export default function MerchantsPage() {
  return (
    <HighRiskShell active="merchants">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-slate-50 sm:text-xl">
            Merchants
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Portfolio-level view of dispute ratios, volume, and composite risk
            scores.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/60 px-3 py-1.5 text-[11px] text-slate-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Monitoring 27 active merchants</span>
          </div>
        </div>
      </header>

      <section className="mt-6 space-y-4">
        <div className="grid gap-4 text-xs text-slate-300 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800/80 bg-slate-950/80 p-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
              Monthly Volume
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-50">
              $16.7M
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Processed across all connected merchants this month.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800/80 bg-slate-950/80 p-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
              Weighted Dispute Ratio
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-50">
              0.71<span className="text-base text-slate-400">%</span>
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Near card network monitoring thresholds for high-risk MCCs.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800/80 bg-slate-950/80 p-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
              At-Risk Merchants
            </p>
            <p className="mt-2 text-2xl font-semibold text-amber-300">4</p>
            <p className="mt-1 text-[11px] text-slate-500">
              Merchants with risk scores &gt;= 80 and rising dispute trends.
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-950/90 shadow-[0_0_0_1px_rgba(15,23,42,1)]">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3 text-xs">
            <p className="font-medium text-slate-200">Merchant portfolio</p>
            <span className="rounded-full bg-slate-900 px-2 py-1 text-[11px] text-slate-400">
              Simulated data for demo
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-0 text-xs">
              <thead>
                <tr className="bg-slate-950/80 text-[11px] uppercase tracking-wide text-slate-500">
                  <th className="border-b border-slate-800 px-4 py-2 text-left font-medium">
                    Merchant
                  </th>
                  <th className="border-b border-slate-800 px-4 py-2 text-right font-medium">
                    Monthly volume
                  </th>
                  <th className="border-b border-slate-800 px-4 py-2 text-right font-medium">
                    Dispute ratio
                  </th>
                  <th className="border-b border-slate-800 px-4 py-2 text-right font-medium">
                    Risk score
                  </th>
                </tr>
              </thead>
              <tbody>
                {merchants.map((m) => {
                  const color =
                    m.riskScore >= 85
                      ? "bg-red-500/15 text-red-200 ring-red-500/50"
                      : m.riskScore >= 75
                      ? "bg-amber-500/15 text-amber-200 ring-amber-500/50"
                      : "bg-emerald-500/15 text-emerald-200 ring-emerald-500/40";

                  return (
                    <tr
                      key={m.name}
                      className="border-b border-slate-900/80 last:border-b-0 hover:bg-slate-900/60"
                    >
                      <td className="px-4 py-3 align-middle text-left text-sm text-slate-100">
                        {m.name}
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Composite band: {m.band}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-slate-200">
                        {m.volume}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-slate-200">
                        {m.disputeRatio}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${color}`}
                        >
                          <span>{m.riskScore}</span>
                          <span className="text-[10px] uppercase tracking-wide">
                            /100
                          </span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </HighRiskShell>
  );
}

