"use client";

import { useEffect, useMemo, useState } from "react";

import type { Category, TransactionType } from "@/types";

interface TransactionFormProps {
  categories: Category[];
  onSubmit: (payload: {
    type: TransactionType;
    amount: number;
    category_id: number;
    subcategory_id: number | null;
    date_time: string;
    note: string;
  }) => Promise<void>;
  onClose: () => void;
}

export function TransactionForm({ categories, onSubmit, onClose }: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState<number | "">("");
  const [subcategoryId, setSubcategoryId] = useState<number | "">("");
  const [note, setNote] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setDateTime(local);
  }, []);

  const filteredCategories = useMemo(() => {
    const incomeNames = new Set(["Salary", "Freelance", "Other income", "Savings"]);
    if (type === "income") {
      return categories.filter((category) => incomeNames.has(category.name));
    }
    return categories.filter((category) => !incomeNames.has(category.name));
  }, [categories, type]);

  const selectedCategory = filteredCategories.find((category) => category.id === categoryId);
  const subcategories = selectedCategory?.children ?? [];

  useEffect(() => {
    setCategoryId("");
    setSubcategoryId("");
  }, [type]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    if (!amount || !categoryId || !dateTime) {
      setError("Amount, category, and date are required.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        type,
        amount: parseFloat(amount),
        category_id: Number(categoryId),
        subcategory_id: subcategoryId ? Number(subcategoryId) : null,
        date_time: new Date(dateTime).toISOString(),
        note: note.trim() || "",
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save transaction");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-stone-900/40 p-4 sm:items-center">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl bg-[#faf7f2] p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-stone-900">Add to your story</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-3 py-1 text-sm text-stone-500 hover:bg-stone-200/60"
          >
            Close
          </button>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2 rounded-2xl bg-stone-200/50 p-1">
          {(["expense", "income"] as TransactionType[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setType(option)}
              className={`rounded-xl py-2 text-sm font-medium capitalize transition ${
                type === option
                  ? option === "income"
                    ? "bg-emerald-600 text-white"
                    : "bg-rose-600 text-white"
                  : "text-stone-600"
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        <label className="mb-4 block">
          <span className="mb-1 block text-sm font-medium text-stone-600">Amount (THB)</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="120"
            className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-lg font-semibold text-stone-900 outline-none ring-amber-700/30 focus:ring-2"
            autoFocus
          />
        </label>

        <div className="mb-4 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-stone-600">Category</span>
            <select
              value={categoryId}
              onChange={(event) => {
                setCategoryId(Number(event.target.value));
                setSubcategoryId("");
              }}
              className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none ring-amber-700/30 focus:ring-2"
            >
              <option value="">Select…</option>
              {filteredCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-stone-600">Subcategory</span>
            <select
              value={subcategoryId}
              onChange={(event) =>
                setSubcategoryId(event.target.value ? Number(event.target.value) : "")
              }
              disabled={!subcategories.length}
              className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none ring-amber-700/30 focus:ring-2 disabled:bg-stone-100"
            >
              <option value="">Optional</option>
              {subcategories.map((subcategory) => (
                <option key={subcategory.id} value={subcategory.id}>
                  {subcategory.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="mb-4 block">
          <span className="mb-1 block text-sm font-medium text-stone-600">When</span>
          <input
            type="datetime-local"
            value={dateTime}
            onChange={(event) => setDateTime(event.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none ring-amber-700/30 focus:ring-2"
          />
        </label>

        <label className="mb-5 block">
          <span className="mb-1 block text-sm font-medium text-stone-600">Note (optional)</span>
          <input
            type="text"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Lunch at mall"
            className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none ring-amber-700/30 focus:ring-2"
          />
        </label>

        {error ? <p className="mb-3 text-sm text-rose-600">{error}</p> : null}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-2xl bg-amber-900 py-3 text-sm font-semibold text-amber-50 transition hover:bg-amber-950 disabled:opacity-60"
        >
          {submitting ? "Saving…" : "Save transaction"}
        </button>
      </form>
    </div>
  );
}
