"use client";

import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { weeklyOrders } from "@/lib/data";
import { daysLeft, isLow, suggestedReorder } from "@/lib/smart";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function Dashboard() {
  const { products, orders, log, restock } = useStore();

  const totalUnits = products.reduce((s, p) => s + p.qty, 0);
  const low = products.filter(isLow).sort((a, b) => daysLeft(a) - daysLeft(b));
  const open = orders.filter((o) => o.status !== "Shipped").length;
  const inTransit = orders.filter((o) => o.status === "Shipped").length;

  const byCat = Object.entries(
    products.reduce((m, p) => ({ ...m, [p.category]: (m[p.category] || 0) + p.qty }), {})
  ).sort((a, b) => b[1] - a[1]);
  const maxCat = Math.max(1, ...byCat.map((c) => c[1]));
  const maxDay = Math.max(...weeklyOrders);

  const kpis = [
    { label: "Products (SKUs)", value: products.length },
    { label: "Units in stock", value: totalUnits.toLocaleString("en-IN") },
    { label: "Need reorder", value: low.length, warn: low.length > 0 },
    { label: "Open orders", value: open },
    { label: "Shipped / in transit", value: inTransit },
  ];

  return (
    <div className="space-y-6 max-w-[1240px]">
      <header>
        <h1 className="text-3xl md:text-4xl font-bold leading-tight">
          {low.length > 0 ? `${low.length} products will run out before the next delivery` : "All stock levels are healthy"}
        </h1>
        <p className="text-[var(--muted)] mt-2">Live overview of stock, orders and reorder predictions.</p>
      </header>

      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {kpis.map((k) => (
          <div key={k.label} className="panel p-4">
            <div className={`text-3xl font-bold ${k.warn ? "text-[var(--accent)]" : ""}`}>{k.value}</div>
            <div className="text-sm text-[var(--muted)] mt-1">{k.label}</div>
          </div>
        ))}
      </section>

      <section className="grid lg:grid-cols-5 gap-4">
        <div className="panel p-5 lg:col-span-3">
          <div className="flex items-center justify-between mb-4 gap-2 flex-wrap">
            <h2 className="text-lg font-semibold">Smart reorder alerts</h2>
            <span className="text-xs text-[var(--muted)]">Reorder point = daily demand × (7d lead + 3d safety)</span>
          </div>
          {low.length === 0 && <p className="text-[var(--muted)]">Nothing to reorder right now.</p>}
          <ul className="divide-y divide-[var(--line)]">
            {low.map((p) => {
              const d = daysLeft(p);
              const sugg = suggestedReorder(p);
              return (
                <li key={p.id} className="py-3 flex items-center gap-3 flex-wrap">
                  <div className="flex-1 min-w-[180px]">
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs text-[var(--muted)]">
                      {p.qty} left · sells {p.daily}/day · bin {p.bin}
                    </div>
                  </div>
                  <span className={`text-sm font-semibold ${d < 7 ? "text-red-400" : "text-amber-300"}`}>
                    {d.toFixed(1)} days left
                  </span>
                  <button className="btn btn-primary" onClick={() => restock(p.id, sugg)}>
                    Order {sugg}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="panel p-5 lg:col-span-2">
          <h2 className="text-lg font-semibold mb-4">Orders, last 7 days</h2>
          <div className="flex items-end gap-2 h-44">
            {weeklyOrders.map((v, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <span className="text-xs text-[var(--muted)]">{v}</span>
                <div
                  className={`w-full rounded-t-md ${i === weeklyOrders.length - 1 ? "bg-[var(--accent)]" : "bg-[#2e6f8e]"}`}
                  style={{ height: `${(v / maxDay) * 100}%` }}
                />
                <span className="text-xs text-[var(--muted)]">{DAYS[i]}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-[var(--muted)] mt-3">Simulated order history.</p>
        </div>
      </section>

      <section className="grid lg:grid-cols-2 gap-4">
        <div className="panel p-5">
          <h2 className="text-lg font-semibold mb-4">Stock by category</h2>
          <div className="space-y-3">
            {byCat.map(([cat, qty]) => (
              <div key={cat}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{cat}</span>
                  <span className="text-[var(--muted)]">{qty} units</span>
                </div>
                <div className="h-3 rounded-full bg-[#1a2540]">
                  <div className="h-3 rounded-full bg-[#2e6f8e]" style={{ width: `${(qty / maxCat) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Activity</h2>
            <Link href="/orders" className="text-sm text-[var(--accent)] hover:underline">
              Go to orders →
            </Link>
          </div>
          <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {log.map((l, i) => (
              <li key={i} className="text-sm flex gap-3">
                <span className="text-[var(--muted)] shrink-0 w-12">{l.t}</span>
                <span>{l.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
