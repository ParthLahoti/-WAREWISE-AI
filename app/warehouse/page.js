"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/components/StoreProvider";
import { BIN_CAPACITY, RACKS, ROWS } from "@/lib/data";
import { allBins, binFill, binPos, ENTRANCE, pickPath } from "@/lib/smart";

const CW = 96; // cell width
const CH = 80; // cell height
const PAD_X = 60;
const PAD_Y = 20;
const STEP_X = 110;
const STEP_Y = 100;
const METERS_PER_STEP = 3; // assumed distance between neighbouring bins

const cellX = (c) => PAD_X + c * STEP_X;
const cellY = (r) => PAD_Y + r * STEP_Y;
const center = ({ r, c }) => ({ x: cellX(c) + CW / 2, y: cellY(r) + CH / 2 });

function heat(f) {
  if (f === 0) return "#16213a";
  if (f < 0.4) return "#1f7a5a";
  if (f < 0.75) return "#b7791f";
  return "#b42318";
}

function WarehouseMap() {
  const { products, orders } = useStore();
  const params = useSearchParams();
  const pickable = orders.filter((o) => o.status === "Received" || o.status === "Picked");
  const [orderId, setOrderId] = useState(params.get("order") || pickable[0]?.id || "");
  const [selectedBin, setSelectedBin] = useState(null);

  const order = orders.find((o) => o.id === orderId);
  const orderBins = order
    ? order.items.map((it) => products.find((p) => p.id === it.productId)?.bin).filter(Boolean)
    : [];
  const { route, total, naive } = pickPath(orderBins);
  const saved = naive > 0 ? Math.round(((naive - total) / naive) * 100) : 0;

  const entrance = center(ENTRANCE);
  const points = [entrance, ...route.map(center), entrance];
  const W = PAD_X + RACKS * STEP_X;
  const H = PAD_Y + ROWS.length * STEP_Y + 60;

  const binProducts = selectedBin ? products.filter((p) => p.bin === selectedBin) : [];

  return (
    <div className="space-y-5 max-w-[1240px]">
      <header>
        <h1 className="text-3xl md:text-4xl font-bold">Warehouse map</h1>
        <p className="text-[var(--muted)] mt-1">Bins coloured by how full they are. Pick an order to see the optimized walking route.</p>
      </header>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="panel p-4 lg:col-span-2">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Warehouse bin layout">
            {ROWS.map((r, ri) => (
              <text key={r} x={20} y={cellY(ri) + CH / 2 + 6} fill="#8a97b0" fontSize="18" fontWeight="700">
                {r}
              </text>
            ))}
            {route.length > 0 && (
                <polyline
                  points={points.map((p) => `${p.x},${p.y}`).join(" ")}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="5"
                  strokeDasharray="10 7"
                  strokeLinejoin="round"
                  pointerEvents="none"
                />
            )}
            {allBins().map((bin) => {
              const pos = binPos(bin);
              const f = binFill(products, bin);
              const onRoute = route.findIndex((x) => x.bin === bin);
              const sel = selectedBin === bin;
              return (
                <g key={bin} onClick={() => setSelectedBin(bin)} className="cursor-pointer">
                  <rect
                    x={cellX(pos.c)}
                    y={cellY(pos.r)}
                    width={CW}
                    height={CH}
                    rx="10"
                    fill={heat(f)}
                    stroke={sel ? "#ffffff" : onRoute >= 0 ? "#f59e0b" : "#1f2a44"}
                    strokeWidth={sel || onRoute >= 0 ? 3 : 1}
                  />
                  <text x={cellX(pos.c) + 10} y={cellY(pos.r) + 24} fill="#e6ecf5" fontSize="16" fontWeight="700">
                    {bin}
                  </text>
                  <text x={cellX(pos.c) + 10} y={cellY(pos.r) + CH - 12} fill="#e6ecf5" fontSize="13" opacity="0.85">
                    {Math.round(f * 100)}% full
                  </text>
                </g>
              );
            })}

            {route.length > 0 && (
              <>

                {route.map((p, i) => {
                  const c = center(p);
                  return (
                    <g key={p.bin} pointerEvents="none">
                      <circle cx={c.x + 26} cy={c.y - 12} r="14" fill="#f59e0b" />
                      <text x={c.x + 26} y={c.y - 7} textAnchor="middle" fontSize="14" fontWeight="800" fill="#111">
                        {i + 1}
                      </text>
                    </g>
                  );
                })}
              </>
            )}

            <rect x={entrance.x - 40} y={entrance.y - 16} width="80" height="32" rx="8" fill="#2e6f8e" />
            <text x={entrance.x} y={entrance.y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">
              Entrance
            </text>
          </svg>

          <div className="flex gap-4 flex-wrap text-xs text-[var(--muted)] mt-3">
            {[["#16213a", "Empty"], ["#1f7a5a", "< 40%"], ["#b7791f", "40–75%"], ["#b42318", "> 75%"]].map(([c, l]) => (
              <span key={l} className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm inline-block" style={{ background: c }} /> {l}
              </span>
            ))}
            <span>Bin capacity: {BIN_CAPACITY} units</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="panel p-5">
            <h2 className="text-lg font-semibold mb-3">Pick-path optimizer</h2>
            <label className="text-sm text-[var(--muted)]" htmlFor="order-select">Order to pick</label>
            <select id="order-select" className="input mt-1" value={orderId} onChange={(e) => setOrderId(e.target.value)}>
              {pickable.length === 0 && <option value="">No orders waiting</option>}
              {pickable.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id} · {o.customer}
                </option>
              ))}
            </select>

            {route.length > 0 && (
              <>
                <ol className="mt-4 space-y-2">
                  {route.map((p, i) => {
                    const items = order.items.filter((it) => products.find((x) => x.id === it.productId)?.bin === p.bin);
                    return (
                      <li key={p.bin} className="flex gap-3 text-sm">
                        <span className="w-6 h-6 shrink-0 rounded-full bg-[var(--accent)] text-black font-bold grid place-items-center text-xs">{i + 1}</span>
                        <span>
                          <b>{p.bin}</b> —{" "}
                          {items.map((it) => `${products.find((x) => x.id === it.productId)?.name} ×${it.qty}`).join(", ")}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                <div className="grid grid-cols-2 gap-3 mt-4">
                  <div className="rounded-xl bg-[#0d1528] p-3">
                    <div className="text-2xl font-bold">{Math.round(total * METERS_PER_STEP)} m</div>
                    <div className="text-xs text-[var(--muted)]">Optimized walk</div>
                  </div>
                  <div className="rounded-xl bg-[#0d1528] p-3">
                    <div className="text-2xl font-bold text-[var(--accent)]">{saved}%</div>
                    <div className="text-xs text-[var(--muted)]">Shorter than list order ({Math.round(naive * METERS_PER_STEP)} m)</div>
                  </div>
                </div>
                <p className="text-xs text-[var(--muted)] mt-3">Nearest-neighbour routing, {METERS_PER_STEP} m between bins assumed.</p>
              </>
            )}
          </div>

          <div className="panel p-5">
            <h2 className="text-lg font-semibold mb-2">{selectedBin ? `Bin ${selectedBin}` : "Bin details"}</h2>
            {!selectedBin && <p className="text-sm text-[var(--muted)]">Click a bin on the map to see its contents.</p>}
            {selectedBin && binProducts.length === 0 && <p className="text-sm text-[var(--muted)]">This bin is empty.</p>}
            <ul className="space-y-2">
              {binProducts.map((p) => (
                <li key={p.id} className="flex justify-between text-sm gap-2">
                  <span>{p.name}</span>
                  <span className="font-semibold">{p.qty}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WarehousePage() {
  return (
    <Suspense fallback={<p className="text-[var(--muted)]">Loading map…</p>}>
      <WarehouseMap />
    </Suspense>
  );
}
