import HighRiskShell from "../ui/high-risk-shell";

const transactions = [
  {
    id: "TXN-983421",
    date: "2026-03-07 14:22",
    amount: "$129.00",
    status: "Approved",
    country: "US",
    bin: "524132",
    riskFlag: "Normal",
  },
  {
    id: "TXN-983417",
    date: "2026-03-07 14:19",
    amount: "$2,410.00",
    status: "Review",
    country: "GB",
    bin: "493812",
    riskFlag: "Elevated",
  },
  {
    id: "TXN-983409",
    date: "2026-03-07 14:15",
    amount: "$19.99",
    status: "Declined",
    country: "FR",
    bin: "471902",
    riskFlag: "Card testing",
  },
  {
    id: "TXN-983398",
    date: "2026-03-07 14:09",
    amount: "$72.50",
    status: "Approved",
    country: "CA",
    bin: "545621",
    riskFlag: "Normal",
  },
  {
    id: "TXN-983392",
    date: "2026-03-07 14:05",
    amount: "$5,880.00",
    status: "Declined",
    country: "DE",
    bin: "400221",
    riskFlag: "High velocity",
  },
];

export default function TransactionsPage() {
  return (
    <HighRiskShell active="transactions">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-slate-50 sm:text-xl">
            Transactions
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Live transaction stream with risk context, issuer BINs, and
            geolocation.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/60 px-3 py-1.5 text-[11px] text-slate-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Last 5 minutes: 9.4k txns</span>
          </div>
        </div>
      </header>

      <section className="mt-6 space-y-4">
        <div className="rounded-2xl border border-slate-800/80 bg-slate-950/80 p-4 text-xs text-slate-300">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
            Filters
          </p>
          <p className="mt-2 text-[11px] text-slate-500">
            This demo shows a static slice of recent transactions. In a live
            environment, you would filter by merchant, status, country, and risk
            flag.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-950/90 shadow-[0_0_0_1px_rgba(15,23,42,1)]">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3 text-xs">
            <p className="font-medium text-slate-200">Recent transactions</p>
            <span className="rounded-full bg-slate-900 px-2 py-1 text-[11px] text-slate-400">
              Streamed from acquiring logs
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-0 text-xs">
              <thead>
                <tr className="bg-slate-950/80 text-[11px] uppercase tracking-wide text-slate-500">
                  <th className="border-b border-slate-800 px-4 py-2 text-left font-medium">
                    Date
                  </th>
                  <th className="border-b border-slate-800 px-4 py-2 text-right font-medium">
                    Amount
                  </th>
                  <th className="border-b border-slate-800 px-4 py-2 text-left font-medium">
                    Status
                  </th>
                  <th className="border-b border-slate-800 px-4 py-2 text-left font-medium">
                    Country
                  </th>
                  <th className="border-b border-slate-800 px-4 py-2 text-left font-medium">
                    BIN
                  </th>
                  <th className="border-b border-slate-800 px-4 py-2 text-left font-medium">
                    Risk flag
                  </th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => {
                  let badgeColor =
                    "bg-emerald-500/15 text-emerald-200 ring-emerald-500/40";
                  if (t.riskFlag === "Elevated") {
                    badgeColor =
                      "bg-amber-500/15 text-amber-200 ring-amber-500/50";
                  }
                  if (t.riskFlag === "Card testing" || t.riskFlag === "High velocity") {
                    badgeColor = "bg-red-500/15 text-red-200 ring-red-500/50";
                  }

                  const statusColor =
                    t.status === "Approved"
                      ? "text-emerald-300"
                      : t.status === "Declined"
                      ? "text-red-300"
                      : "text-amber-200";

                  return (
                    <tr
                      key={t.id}
                      className="border-b border-slate-900/80 last:border-b-0 hover:bg-slate-900/60"
                    >
                      <td className="whitespace-nowrap px-4 py-3 text-left text-slate-200">
                        <div className="font-medium">{t.id}</div>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {t.date}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-slate-100">
                        {t.amount}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-left">
                        <span className={`text-[11px] font-semibold ${statusColor}`}>
                          {t.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-left text-slate-200">
                        {t.country}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-left text-slate-200">
                        {t.bin}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-left">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${badgeColor}`}
                        >
                          {t.riskFlag}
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

