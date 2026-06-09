"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { PeriodFilter } from "@/components/PeriodFilter";
import { TimelineCard } from "@/components/TimelineCard";
import { TransactionForm } from "@/components/TransactionForm";
import {
  createTransaction,
  deleteTransaction,
  getCategories,
  getTransactions,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatAmount, formatDateHeader } from "@/lib/format";
import type { Category, TimelinePeriod, Transaction } from "@/types";

export default function TimelinePage() {
  const { token, user } = useAuth();
  const [period, setPeriod] = useState<TimelinePeriod>("month");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const [txns, cats] = await Promise.all([
        getTransactions(token, period),
        getCategories(token),
      ]);
      setTransactions(txns);
      setCategories(cats);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load timeline");
    } finally {
      setLoading(false);
    }
  }, [token, period]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const grouped = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    for (const transaction of transactions) {
      const key = formatDateHeader(transaction.date_time);
      const list = map.get(key) ?? [];
      list.push(transaction);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [transactions]);

  const totals = useMemo(() => {
    return transactions.reduce(
      (acc, transaction) => {
        const amount = parseFloat(transaction.amount);
        if (transaction.type === "income") {
          acc.income += amount;
        } else {
          acc.spending += amount;
        }
        return acc;
      },
      { income: 0, spending: 0 },
    );
  }, [transactions]);

  async function handleCreate(payload: {
    type: "income" | "expense";
    amount: number;
    category_id: number;
    subcategory_id: number | null;
    date_time: string;
    note: string;
  }) {
    if (!token) return;
    await createTransaction(token, payload);
    await loadData();
  }

  async function handleDelete(id: number) {
    if (!token) return;
    await deleteTransaction(token, id);
    await loadData();
  }

  return (
    <main className="px-4 pb-6 pt-6">
      <header className="mb-6">
        <p className="text-sm text-stone-500">Welcome back, {user?.name}</p>
        <h1 className="mt-1 text-2xl font-semibold text-stone-900">Timeline</h1>
        <p className="mt-1 text-sm text-stone-500">
          Your money as a story — every transaction is a chapter.
        </p>
      </header>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <PeriodFilter value={period} onChange={setPeriod} />
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-700">
            +{formatAmount(totals.income)}
          </span>
          <span className="rounded-full bg-rose-50 px-3 py-1 font-medium text-rose-700">
            −{formatAmount(totals.spending)}
          </span>
        </div>
      </div>

      {error ? (
        <p className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      ) : null}

      {loading ? (
        <p className="text-center text-sm text-stone-500">Loading your story…</p>
      ) : grouped.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 px-6 py-12 text-center">
          <p className="text-stone-600">No transactions yet for this period.</p>
          <p className="mt-1 text-sm text-stone-400">
            Tap + below to log your first entry.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(([day, items]) => (
            <section key={day}>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-amber-900/70">
                {day}
              </h2>
              <div className="space-y-3">
                {items.map((transaction) => (
                  <TimelineCard
                    key={transaction.id}
                    transaction={transaction}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => setShowForm(true)}
        className="fixed bottom-20 right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-amber-900 text-2xl text-amber-50 shadow-lg transition hover:bg-amber-950 sm:right-[calc(50%-14rem)]"
        aria-label="Add transaction"
      >
        +
      </button>

      {showForm ? (
        <TransactionForm
          categories={categories}
          onSubmit={handleCreate}
          onClose={() => setShowForm(false)}
        />
      ) : null}
    </main>
  );
}
