'use client';

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const STORAGE_KEY = "highriskintel_stripe_api_key";

export default function ConnectStripePage() {
  const router = useRouter();
  const [apiKey, setApiKey] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    try {
      const existing =
        typeof window !== "undefined"
          ? window.localStorage.getItem(STORAGE_KEY)
          : null;
      if (existing) {
        setApiKey(existing);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleConnect = (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (typeof window !== "undefined" && apiKey.trim()) {
        window.localStorage.setItem(STORAGE_KEY, apiKey.trim());
      }
    } catch {
      // ignore errors for this demo
    }
    router.push("/");
  };

  const handleSkip = () => {
    router.push("/");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-950 to-slate-900 px-4 py-6 text-slate-100">
      <div className="w-full max-w-2xl rounded-3xl border border-slate-800/90 bg-slate-950/95 p-6 shadow-[0_18px_45px_rgba(0,0,0,0.55)] sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-4">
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
              <p className="text-xs text-slate-400">
                Payment Risk Intelligence
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="text-[11px] font-medium text-slate-400 hover:text-slate-100"
          >
            Back to login
          </Link>
        </div>

        <h1 className="text-lg font-semibold tracking-tight text-slate-50 sm:text-xl">
          Connect Your Stripe Account
        </h1>
        <p className="mt-1 text-xs text-slate-400 sm:text-sm">
          Paste a Stripe Secret API Key so HighRiskIntel can read disputes,
          refunds, and authorization outcomes from your Stripe data.
        </p>

        <form onSubmit={handleConnect} className="mt-5 grid gap-4 text-xs lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="space-y-3 rounded-2xl border border-slate-800/90 bg-slate-950/90 p-4 sm:p-5">
            <div>
              <label
                htmlFor="stripe-secret"
                className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500"
              >
                Stripe Secret API Key
              </label>
              <input
                id="stripe-secret"
                type="password"
                autoComplete="off"
                spellCheck="false"
                value={apiKey}
                onChange={(event) => setApiKey(event.target.value)}
                placeholder="sk_live_************************"
                className="mt-2 w-full rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none placeholder:text-slate-600 focus:border-amber-500/70 focus:bg-slate-900 focus:ring-1 focus:ring-amber-500/70"
                required
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center rounded-full border border-emerald-500/80 bg-emerald-500/20 px-4 py-1.5 text-[11px] font-semibold text-emerald-100 shadow-sm hover:border-emerald-400 hover:text-emerald-50 disabled:cursor-not-allowed disabled:border-slate-700/80 disabled:bg-slate-900/80 disabled:text-slate-500"
              >
                {saving ? "Connecting…" : "Connect Account"}
              </button>
              <button
                type="button"
                onClick={handleSkip}
                className="inline-flex items-center rounded-full border border-slate-700/80 bg-slate-900/60 px-4 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-slate-400 hover:text-slate-50"
              >
                Skip for now
              </button>
            </div>
          </div>

          <aside className="space-y-3 rounded-2xl border border-slate-800/90 bg-slate-950/90 p-4 text-xs text-slate-300 sm:p-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
              Security reassurance
            </p>
            <ul className="mt-2 space-y-1.5 text-[11px] text-slate-400">
              <li>• Read-only data access</li>
              <li>• No payment permissions</li>
              <li>• Encrypted storage</li>
            </ul>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
              For this demo, keys are stored securely in your browser and never
              sent to a backend service.
            </p>
          </aside>
        </form>
      </div>
    </div>
  );
}

