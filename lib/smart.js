// The "smart" logic: reorder prediction + pick-path optimization.
import { BIN_CAPACITY, LEAD_TIME_DAYS, RACKS, ROWS, SAFETY_DAYS } from "./data";

// Reorder point = demand during lead time + safety stock
export function reorderPoint(p) {
  return Math.ceil(p.daily * (LEAD_TIME_DAYS + SAFETY_DAYS));
}

export function daysLeft(p) {
  return p.daily > 0 ? p.qty / p.daily : Infinity;
}

// How much to order so stock lasts lead time + safety + 14 days of cover
export function suggestedReorder(p) {
  const target = Math.ceil(p.daily * (LEAD_TIME_DAYS + SAFETY_DAYS + 14));
  return Math.max(0, target - p.qty);
}

export function isLow(p) {
  return p.qty <= reorderPoint(p);
}

export function stockStatus(p) {
  const d = daysLeft(p);
  if (d < LEAD_TIME_DAYS) return { label: "Critical", color: "bg-red-500/20 text-red-300" };
  if (isLow(p)) return { label: "Reorder", color: "bg-amber-500/20 text-amber-300" };
  return { label: "Healthy", color: "bg-emerald-500/20 text-emerald-300" };
}

// Bin "A3" -> { r: 0, c: 2 }
export function binPos(bin) {
  return { r: ROWS.indexOf(bin[0]), c: Number(bin.slice(1)) - 1 };
}

export function allBins() {
  return ROWS.flatMap((r) => Array.from({ length: RACKS }, (_, i) => `${r}${i + 1}`));
}

export function binFill(products, bin) {
  const used = products.filter((p) => p.bin === bin).reduce((s, p) => s + p.qty, 0);
  return Math.min(1, used / BIN_CAPACITY);
}

// Entrance sits below row D, at the left side
export const ENTRANCE = { r: ROWS.length, c: -0.5 };

const dist = (a, b) => Math.abs(a.r - b.r) + Math.abs(a.c - b.c);

// Nearest-neighbour route: from entrance, always walk to the closest unvisited bin,
// then return to the entrance. Returns ordered bins + total distance.
export function pickPath(bins) {
  const unique = [...new Set(bins)];
  let current = ENTRANCE;
  const route = [];
  let total = 0;
  const left = unique.map((b) => ({ bin: b, ...binPos(b) }));
  while (left.length) {
    let best = 0;
    for (let i = 1; i < left.length; i++) {
      if (dist(current, left[i]) < dist(current, left[best])) best = i;
    }
    const next = left.splice(best, 1)[0];
    total += dist(current, next);
    route.push(next);
    current = next;
  }
  total += dist(current, ENTRANCE);

  // Naive route (order as listed) for comparison
  let naive = 0;
  let cur = ENTRANCE;
  unique.map((b) => binPos(b)).forEach((p) => {
    naive += dist(cur, p);
    cur = p;
  });
  naive += dist(cur, ENTRANCE);

  return { route, total, naive };
}
