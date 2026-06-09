"use client";

import { formatAmount, formatTime } from "@/lib/format";
import type { Transaction } from "@/types";

const categoryEmoji: Record<string, string> = {
  Food: "🍜",
  Transport: "🚕",
  Housing: "🏠",
  Shopping: "🛍️",
  Health: "💊",
  Entertainment: "🎬",
  Savings: "💰",
  Salary: "💼",
  Freelance: "✨",
  "Other income": "📥",
  "Other expense": "📤",
};

interface TimelineCardProps {
  transaction: Transaction;
  onDelete?: (id: number) => void;
}

export function TimelineCard({ transaction, onDelete }: TimelineCardProps) {
  const isIncome = transaction.type === "income";
  const emoji = categoryEmoji[transaction.category.name] ?? "💸";
  const label = transaction.subcategory?.name ?? transaction.category.name;

  return (
    <article className="group relative rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="text-2xl">{emoji}</span>
          <div>
            <h3 className="font-semibold text-stone-900">{label}</h3>
            {transaction.note ? (
              <p className="mt-0.5 text-sm text-stone-500">{transaction.note}</p>
            ) : null}
            <p className="mt-1 text-xs text-stone-400">{formatTime(transaction.date_time)}</p>
          </div>
        </div>
        <div className="text-right">
          <p
            className={`font-semibold tabular-nums ${
              isIncome ? "text-emerald-700" : "text-rose-700"
            }`}
          >
            {isIncome ? "+" : "−"}
            {formatAmount(transaction.amount)}
          </p>
          <span
            className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${
              isIncome
                ? "bg-emerald-50 text-emerald-700"
                : "bg-rose-50 text-rose-700"
            }`}
          >
            {transaction.type}
          </span>
        </div>
      </div>
      {onDelete ? (
        <button
          type="button"
          onClick={() => onDelete(transaction.id)}
          className="absolute right-3 top-3 hidden rounded-lg px-2 py-1 text-xs text-stone-400 hover:bg-stone-100 hover:text-rose-600 group-hover:block"
        >
          Delete
        </button>
      ) : null}
    </article>
  );
}
