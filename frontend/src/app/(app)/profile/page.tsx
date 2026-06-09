"use client";

import { useRouter } from "next/navigation";

import { useAuth } from "@/lib/auth";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <main className="px-4 pb-6 pt-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-stone-900">Profile</h1>
        <p className="mt-1 text-sm text-stone-500">Your journal settings.</p>
      </header>

      <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-stone-500">Signed in as</p>
        <p className="mt-1 text-lg font-semibold text-stone-900">{user?.name}</p>
        <p className="text-sm text-stone-500">{user?.email}</p>
      </section>

      <section className="mt-4 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-amber-900/70">
          Coming in V1.5
        </h2>
        <ul className="mt-3 space-y-2 text-sm text-stone-600">
          <li>Story mode summaries</li>
          <li>Category charts</li>
          <li>Net worth snapshots</li>
          <li>Flow diagram (Sankey)</li>
        </ul>
      </section>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-6 w-full rounded-2xl border border-stone-300 bg-white py-3 text-sm font-medium text-stone-700 hover:bg-stone-50"
      >
        Sign out
      </button>
    </main>
  );
}
