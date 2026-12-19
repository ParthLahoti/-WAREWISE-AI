"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { STATUSES } from "@/lib/data";

const COLORS = {
  Received: "border-t-sky-400",
  Picked: "border-t-amber-400",
  Packed: "border-t-violet-400",
  Shipped: "border-t-emerald-400",
};
const NEXT_LABEL = { Received: "Pick items", Picked: "Pack", Packed: "Ship" };

export default function Orders() {
  const { orders, products, advanceOrder, createRandomOrder } = useStore();
  const [error, setError] = useState("");
  const name = (id) => products.find((p) => p.id === id)?.name || "Removed product";

  const move = (id) => setError(advanceOrder(id) || "");

  return (
    <div className="space-y-5 max-w-[1400px]">
      <header className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold">Order pipeline</h1>
          <p className="text-[var(--muted)] mt-1">Stock is deducted automatically when an order is picked.</p>
        </div>
        <button className="btn btn-primary" onClick={createRandomOrder}>+ Simulate new order</button>
      </header>

      {error && (
        <div className="panel p-3 border-red-500/50 text-red-300 text-sm flex justify-between gap-3">
          {error}
          <button onClick={() => setError("")} className="text-[var(--muted)]">Dismiss</button>
        </div>
      )}

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {STATUSES.map((s) => {
          const list = orders.filter((o) => o.status === s);
          return (
            <section key={s} className={`panel border-t-4 ${COLORS[s]} p-3 min-h-[200px]`}>
              <h2 className="font-semibold px-1 mb-3 flex justify-between">
                {s} <span className="text-[var(--muted)]">{list.length}</span>
              </h2>
              <div className="space-y-3">
                {list.map((o) => (
                  <article key={o.id} className="rounded-xl bg-[#0d1528] border border-[var(--line)] p-3">
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold">{o.id}</span>
                      <span className="text-[var(--muted)]">{o.city}</span>
                    </div>
                    <div className="text-xs text-[var(--muted)] mb-2">{o.customer}</div>
                    <ul className="text-xs space-y-0.5 mb-3">
                      {o.items.map((it) => (
                        <li key={it.productId} className="flex justify-between gap-2">
                          <span className="truncate">{name(it.productId)}</span>
                          <span className="text-[var(--muted)]">×{it.qty}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="flex gap-2 flex-wrap">
                      {s !== "Shipped" ? (
                        <button className="btn btn-primary !py-1.5 text-xs" onClick={() => move(o.id)}>
                          {NEXT_LABEL[s]} →
                        </button>
                      ) : (
                        <span className="text-xs text-emerald-300">In transit to {o.city}</span>
                      )}
                      {s === "Received" && (
                        <Link href={`/warehouse?order=${o.id}`} className="btn btn-ghost !py-1.5 text-xs">
                          Pick route
                        </Link>
                      )}
                    </div>
                  </article>
                ))}
                {list.length === 0 && <p className="text-sm text-[var(--muted)] px-1">No orders.</p>}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
