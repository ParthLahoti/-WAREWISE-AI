"use client";

import { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { allBins, daysLeft, reorderPoint, stockStatus, suggestedReorder } from "@/lib/smart";

const empty = { sku: "", name: "", category: "Electronics", qty: 0, bin: "A1", daily: 1 };
const CATEGORIES = ["Electronics", "Mechanical", "Packaging", "Agri-tech", "Safety"];

export default function Inventory() {
  const { products, addProduct, updateProduct, deleteProduct, restock } = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  const rows = products.filter(
    (p) =>
      (cat === "All" || p.category === cat) &&
      `${p.sku} ${p.name} ${p.bin}`.toLowerCase().includes(q.toLowerCase())
  );

  const submit = async (e) => {
    e.preventDefault();
    if (!form.sku.trim() || !form.name.trim()) return setError("SKU and name are required.");
    if (products.some((p) => p.sku.toLowerCase() === form.sku.trim().toLowerCase()))
      return setError("That SKU already exists.");
    if (!await addProduct({ ...form, sku: form.sku.trim(), name: form.name.trim(), qty: Number(form.qty), daily: Number(form.daily) })) return;
    setForm(empty);
    setError("");
    setShowForm(false);
  };

  return (
    <div className="space-y-5 max-w-[1240px]">
      <header className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold">Inventory</h1>
          <p className="text-[var(--muted)] mt-1">{products.length} products across {new Set(products.map((p) => p.bin)).size} bins</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Close" : "+ Add product"}
        </button>
      </header>

      {showForm && (
        <form onSubmit={submit} className="panel p-5 grid grid-cols-2 md:grid-cols-6 gap-3 items-end">
          {[
            ["sku", "SKU", "text"],
            ["name", "Name", "text"],
          ].map(([k, label, type]) => (
            <label key={k} className="text-sm space-y-1 col-span-2 md:col-span-1">
              <span className="text-[var(--muted)]">{label}</span>
              <input id={`f-${k}`} className="input" type={type} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
            </label>
          ))}
          <label className="text-sm space-y-1">
            <span className="text-[var(--muted)]">Category</span>
            <select id="f-cat" className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="text-sm space-y-1">
            <span className="text-[var(--muted)]">Bin</span>
            <select id="f-bin" className="input" value={form.bin} onChange={(e) => setForm({ ...form, bin: e.target.value })}>
              {allBins().map((b) => <option key={b}>{b}</option>)}
            </select>
          </label>
          <label className="text-sm space-y-1">
            <span className="text-[var(--muted)]">Qty</span>
            <input id="f-qty" className="input" type="number" min="0" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} />
          </label>
          <label className="text-sm space-y-1">
            <span className="text-[var(--muted)]">Sold / day</span>
            <input id="f-daily" className="input" type="number" min="0" step="0.5" value={form.daily} onChange={(e) => setForm({ ...form, daily: e.target.value })} />
          </label>
          <div className="col-span-2 md:col-span-6 flex items-center gap-3">
            <button className="btn btn-primary" type="submit">Save product</button>
            {error && <span className="text-sm text-red-400">{error}</span>}
          </div>
        </form>
      )}

      <div className="flex gap-3 flex-wrap">
        <input id="search" className="input max-w-sm" placeholder="Search SKU, name or bin…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="flex gap-1 flex-wrap">
          {["All", ...CATEGORIES].map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`btn ${cat === c ? "btn-primary" : "btn-ghost"}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="panel overflow-x-auto">
        <table className="w-full text-sm min-w-[860px]">
          <thead className="text-left text-[var(--muted)] border-b border-[var(--line)]">
            <tr>
              {["SKU", "Product", "Bin", "Stock", "Sold/day", "Days left", "Reorder pt", "Status", ""].map((h) => (
                <th key={h} className="px-4 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {rows.map((p) => {
              const st = stockStatus(p);
              const d = daysLeft(p);
              return (
                <tr key={p.id} className="hover:bg-[#15203a]">
                  <td className="px-4 py-3 font-mono text-xs text-[var(--muted)]">{p.sku}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs text-[var(--muted)]">{p.category}</div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      aria-label={`Bin for ${p.name}`}
                      className="input !w-20 !py-1"
                      value={p.bin}
                      onChange={(e) => updateProduct(p.id, { bin: e.target.value })}
                    >
                      {allBins().map((b) => <option key={b}>{b}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button className="btn btn-ghost !px-2.5 !py-1" aria-label="Decrease" onClick={() => updateProduct(p.id, { qty: Math.max(0, p.qty - 1) })}>−</button>
                      <span className="w-12 text-center font-semibold">{p.qty}</span>
                      <button className="btn btn-ghost !px-2.5 !py-1" aria-label="Increase" onClick={() => updateProduct(p.id, { qty: p.qty + 1 })}>+</button>
                    </div>
                  </td>
                  <td className="px-4 py-3">{p.daily}</td>
                  <td className="px-4 py-3">{Number.isFinite(d) ? d.toFixed(1) : "—"}</td>
                  <td className="px-4 py-3">{reorderPoint(p)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${st.color}`}>{st.label}</span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {st.label !== "Healthy" && (
                      <button className="btn btn-primary !py-1 mr-2" onClick={() => restock(p.id, suggestedReorder(p))}>
                        Order {suggestedReorder(p)}
                      </button>
                    )}
                    <button className="btn btn-ghost !py-1 text-red-300" onClick={() => deleteProduct(p.id)}>Delete</button>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-[var(--muted)]">No products match your search.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
