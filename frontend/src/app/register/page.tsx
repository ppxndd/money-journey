"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/lib/auth";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(email, name, password);
      router.replace("/timeline");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6">
      <div className="mb-8 text-center">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-amber-800/70">
          Money Journey
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-stone-900">Start your journal</h1>
        <p className="mt-2 text-sm text-stone-500">
          One account, one story. Manual entries for now — fast and reflective.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
        <label className="mb-4 block">
          <span className="mb-1 block text-sm font-medium text-stone-600">Name</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 outline-none ring-amber-700/30 focus:ring-2"
            required
          />
        </label>

        <label className="mb-4 block">
          <span className="mb-1 block text-sm font-medium text-stone-600">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 outline-none ring-amber-700/30 focus:ring-2"
            required
          />
        </label>

        <label className="mb-5 block">
          <span className="mb-1 block text-sm font-medium text-stone-600">Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 outline-none ring-amber-700/30 focus:ring-2"
            required
          />
        </label>

        {error ? <p className="mb-3 text-sm text-rose-600">{error}</p> : null}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-2xl bg-amber-900 py-3 text-sm font-semibold text-amber-50 hover:bg-amber-950 disabled:opacity-60"
        >
          {submitting ? "Creating…" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-500">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-amber-900 hover:underline">
          Sign in
        </Link>
      </p>
    </main>
  );
}
