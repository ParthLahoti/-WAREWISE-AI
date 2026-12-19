"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "./StoreProvider";
import { isLow } from "@/lib/smart";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/inventory", label: "Inventory" },
  { href: "/orders", label: "Orders" },
  { href: "/warehouse", label: "Warehouse map" },
];

export default function Sidebar() {
  const path = usePathname();
  const { products, orders, reset } = useStore();
  const low = products.filter(isLow).length;
  const open = orders.filter((o) => o.status !== "Shipped").length;
  const badge = { "/inventory": low, "/orders": open };

  return (
    <aside className="md:w-60 md:min-h-screen md:border-r border-b md:border-b-0 border-[var(--line)] bg-[#0d1628] p-4 flex md:flex-col gap-4 md:gap-6 overflow-x-auto">
      <div className="flex items-center gap-3 shrink-0">
        <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden>
          <rect width="34" height="34" rx="9" fill="#f59e0b" />
          <path d="M7 15 L17 8 L27 15 V26 H7 Z" fill="#111" />
          <rect x="12" y="17" width="10" height="9" fill="#f59e0b" />
          <path d="M12 20 H22 M12 23 H22" stroke="#111" strokeWidth="1.5" />
        </svg>
        <div className="hidden md:block">
          <div className="font-bold leading-tight">SmartWare</div>
          <div className="text-xs text-[var(--muted)]">Logistics & warehouse</div>
        </div>
      </div>

      <nav className="flex md:flex-col gap-1">
        {links.map((l) => {
          const active = path === l.href;
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap ${
                active ? "bg-[var(--accent)] text-black" : "text-[var(--ink)] hover:bg-[#1a2540]"
              }`}
            >
              {l.label}
              {badge[l.href] > 0 && (
                <span className={`text-xs rounded-full px-2 py-0.5 ${active ? "bg-black/20" : "bg-[#24314f]"}`}>
                  {badge[l.href]}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="md:mt-auto shrink-0">
        <button className="btn btn-ghost text-xs" onClick={reset}>
          Reset demo data
        </button>
        <p className="hidden md:block text-xs text-[var(--muted)] mt-3">All data is simulated for demo.</p>
      </div>
    </aside>
  );
}
