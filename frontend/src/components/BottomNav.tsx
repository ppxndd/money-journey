"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/timeline", label: "Timeline", icon: "◷" },
  { href: "/reports", label: "Reports", icon: "▤" },
  { href: "/profile", label: "Profile", icon: "◎" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-stone-200/80 bg-[#faf7f2]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-lg items-center justify-around px-4 py-2">
        {links.map((link) => {
          const active = pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-4 py-2 text-xs transition ${
                active
                  ? "text-amber-900"
                  : "text-stone-500 hover:text-stone-700"
              }`}
            >
              <span className="text-lg leading-none">{link.icon}</span>
              <span className={active ? "font-semibold" : "font-medium"}>
                {link.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
