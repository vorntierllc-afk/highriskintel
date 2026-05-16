'use client';

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SignUpPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [company, setCompany] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    // Demo only: mark a fixed merchant as "logged in" via cookie.
    document.cookie = "highriskintel_merchant_id=1; path=/; samesite=lax";
    router.push("/connect-stripe");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-950 to-slate-900 px-4 py-6 text-slate-100">
      <div className="w-full max-w-md rounded-3xl border border-slate-800/90 bg-slate-950/95 p-6 shadow-[0_18px_45px_rgba(0,0,0,0.55)] sm:p-7">
        <div className="mb-5 flex items-center gap-3">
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

        <h1 className="text-lg font-semibold tracking-tight text-slate-50 sm:text-xl">
          Create your HighRiskIntel account
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          Start monitoring authorization quality, disputes, and refunds in
          minutes.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-xs">
          <div>
            <label
              htmlFor="full-name"
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500"
            >
              Full Name
            </label>
            <input
              id="full-name"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none placeholder:text-slate-600 focus:border-amber-500/70 focus:bg-slate-900 focus:ring-1 focus:ring-amber-500/70"
              placeholder="Ada Lovelace"
              required
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none placeholder:text-slate-600 focus:border-amber-500/70 focus:bg-slate-900 focus:ring-1 focus:ring-amber-500/70"
              placeholder="you@company.com"
              required
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none placeholder:text-slate-600 focus:border-amber-500/70 focus:bg-slate-900 focus:ring-1 focus:ring-amber-500/70"
              placeholder="Create a strong password"
              required
            />
          </div>

          <div>
            <label
              htmlFor="company"
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500"
            >
              Company / Store Name
            </label>
            <input
              id="company"
              type="text"
              value={company}
              onChange={(event) => setCompany(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none placeholder:text-slate-600 focus:border-amber-500/70 focus:bg-slate-900 focus:ring-1 focus:ring-amber-500/70"
              placeholder="Acme Storefront"
              required
            />
          </div>

          <button
            type="submit"
            className="mt-1 inline-flex w-full items-center justify-center rounded-full border border-amber-500/80 bg-amber-500/20 px-4 py-2 text-[11px] font-semibold text-amber-100 shadow-sm hover:border-amber-400 hover:text-amber-50"
          >
            Create Account
          </button>
        </form>

        <p className="mt-4 text-[11px] text-slate-500">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-amber-200 hover:text-amber-100"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

