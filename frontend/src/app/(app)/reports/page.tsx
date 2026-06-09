"use client";

import { useEffect, useState } from "react";

import { getMonthlyReport } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatAmount, monthLabel } from "@/lib/format";
import type { MonthlyReport } from "@/types";

export default function ReportsPage() {
  const { token } = useAuth();
  const [report, setReport] = useState<MonthlyReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    getMonthlyReport(token)
      .then(setReport)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load report"))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <main className="px-4 pb-6 pt-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-stone-900">Monthly journal</h1>
        <p className="mt-1 text-sm text-stone-500">
          A diary page of your financial month.
        </p>
      </header>

      {loading ? (
        <p className="text-sm text-stone-500">Preparing your report…</p>
      ) : error ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      ) : report ? (
        <div className="space-y-4">
          <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-amber-900/80">
              {monthLabel(report.year, report.month)}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-xs uppercase tracking-wide text-stone-400">Income</p>
                <p className="mt-1 font-semibold text-emerald-700">
                  {formatAmount(report.total_income)}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-stone-400">Spending</p>
                <p className="mt-1 font-semibold text-rose-700">
                  {formatAmount(report.total_spending)}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-stone-400">Net</p>
                <p
                  className={`mt-1 font-semibold ${
                    parseFloat(report.net) >= 0 ? "text-emerald-700" : "text-rose-700"
                  }`}
                >
                  {formatAmount(report.net)}
                </p>
              </div>
            </div>

            {report.spending_change_percent !== null ? (
              <p className="mt-4 rounded-xl bg-stone-50 px-4 py-3 text-sm text-stone-600">
                Spending{" "}
                {report.spending_change_percent > 0 ? "increased" : "decreased"} by{" "}
                <span className="font-semibold text-stone-900">
                  {Math.abs(report.spending_change_percent)}%
                </span>{" "}
                compared to last month.
              </p>
            ) : null}
          </section>

          <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-amber-900/70">
              Top categories
            </h2>
            {report.top_categories.length === 0 ? (
              <p className="mt-3 text-sm text-stone-500">No spending recorded this month.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {report.top_categories.map((category) => (
                  <li key={category.category_id}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-medium text-stone-800">
                        {category.category_name}
                      </span>
                      <span className="text-stone-500">
                        {formatAmount(category.total)} · {category.percentage}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full bg-amber-800/80"
                        style={{ width: `${category.percentage}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : null}
    </main>
  );
}
