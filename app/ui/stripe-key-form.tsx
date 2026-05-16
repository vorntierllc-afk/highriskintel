'use client';

import { FormEvent, useEffect, useState } from "react";

const STORAGE_KEY = "highriskintel_stripe_api_key";

export default function StripeKeyForm() {
  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");

  useEffect(() => {
    try {
      const stored =
        typeof window !== "undefined"
          ? window.localStorage.getItem(STORAGE_KEY)
          : null;
      if (stored) {
        setApiKey(stored);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setStatus("saving");
    try {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(STORAGE_KEY, apiKey.trim());
      }
      setStatus("saved");
      setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("idle");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-slate-800/90 bg-slate-950/90 p-4 text-xs text-slate-300 shadow-[0_0_0_1px_rgba(15,23,42,1)] sm:p-5"
    >
      <div>
        <label
          htmlFor="stripe-key"
          className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500"
        >
          Stripe secret key
        </label>
        <p className="mt-1 text-[11px] text-slate-500">
          Required to pull disputes, refunds, and authorization outcomes. Use a
          restricted key in non-production environments.
        </p>
      </div>

      <div className="space-y-1.5">
        <input
          id="stripe-key"
          type="password"
          autoComplete="off"
          spellCheck="false"
          value={apiKey}
          onChange={(event) => setApiKey(event.target.value)}
          placeholder="sk_live_************************"
          className="mt-1 w-full rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none ring-0 placeholder:text-slate-600 focus:border-amber-500/70 focus:bg-slate-900 focus:ring-1 focus:ring-amber-500/70"
        />
        <p className="text-[10px] text-slate-500">
          Keys are stored locally in your browser for this demo and are not sent
          to a backend.
        </p>
      </div>

      <div className="flex items-center justify-between pt-1">
        <button
          type="submit"
          disabled={status === "saving"}
          className="inline-flex items-center rounded-full border border-amber-500/70 bg-amber-500/20 px-4 py-1.5 text-[11px] font-semibold text-amber-100 shadow-sm hover:border-amber-400 hover:text-amber-50 disabled:cursor-not-allowed disabled:border-slate-700/80 disabled:bg-slate-900/80 disabled:text-slate-500"
        >
          {status === "saving" ? "Saving…" : "Save Stripe key"}
        </button>

        <div className="text-[11px] text-slate-500">
          {status === "saved" ? (
            <span className="text-emerald-300">Key saved locally.</span>
          ) : apiKey ? (
            <span>Not synced to any external service.</span>
          ) : (
            <span>Paste a Stripe secret key to begin.</span>
          )}
        </div>
      </div>
    </form>
  );
}

