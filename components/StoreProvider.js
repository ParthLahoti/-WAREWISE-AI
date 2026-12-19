"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { seedOrders, seedProducts, STATUSES } from "@/lib/data";

const StoreContext = createContext(null);
const KEY = "smart-warehouse-v1";

const timeNow = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const CUSTOMERS = [
  ["AgroTech Pune", "Pune"],
  ["Kisan Drones", "Nagpur"],
  ["RoboLabs Bengaluru", "Bengaluru"],
  ["MakerHub Delhi", "Delhi"],
  ["GreenRows Jaipur", "Jaipur"],
  ["Coastal Agri Kochi", "Kochi"],
];

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(seedProducts);
  const [orders, setOrders] = useState(seedOrders);
  const [log, setLog] = useState([]);
  const [loaded, setLoaded] = useState(false);

  // Load saved state once in the browser
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved) {
        setProducts(saved.products);
        setOrders(saved.orders);
        setLog(saved.log || []);
      } else {
        setLog([{ t: timeNow(), text: "Warehouse system started" }]);
      }
    } catch {}
    setLoaded(true);
  }, []);

  // Save on every change
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ products, orders, log }));
    } catch {}
  }, [products, orders, log, loaded]);

  const addLog = (text) => setLog((l) => [{ t: timeNow(), text }, ...l].slice(0, 30));

  const addProduct = (p) => {
    const id = Math.max(0, ...products.map((x) => x.id)) + 1;
    setProducts((ps) => [...ps, { ...p, id }]);
    addLog(`Added product ${p.sku} (${p.name}) to bin ${p.bin}`);
  };

  const updateProduct = (id, patch) =>
    setProducts((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  const deleteProduct = (id) => {
    const p = products.find((x) => x.id === id);
    setProducts((ps) => ps.filter((x) => x.id !== id));
    if (p) addLog(`Removed product ${p.sku}`);
  };

  const restock = (id, amount) => {
    const p = products.find((x) => x.id === id);
    updateProduct(id, { qty: (p?.qty || 0) + amount });
    if (p) addLog(`Purchase order received: +${amount} × ${p.name}`);
  };

  // Move an order to the next stage. Stock is deducted when it gets picked.
  // Returns an error message if it can't move.
  const advanceOrder = (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return null;
    const idx = STATUSES.indexOf(order.status);
    if (idx >= STATUSES.length - 1) return null;
    const next = STATUSES[idx + 1];

    if (next === "Picked") {
      const short = order.items.find((it) => {
        const p = products.find((x) => x.id === it.productId);
        return !p || p.qty < it.qty;
      });
      if (short) {
        const p = products.find((x) => x.id === short.productId);
        return `Not enough stock for ${p ? p.name : "a removed product"}. Restock it first.`;
      }
      setProducts((ps) =>
        ps.map((p) => {
          const it = order.items.find((i) => i.productId === p.id);
          return it ? { ...p, qty: p.qty - it.qty } : p;
        })
      );
    }
    setOrders((os) => os.map((o) => (o.id === orderId ? { ...o, status: next } : o)));
    addLog(`${orderId} → ${next}`);
    return null;
  };

  // Simulate a new incoming order with 2–4 random products
  const createRandomOrder = () => {
    const pool = [...products].sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 3));
    const [customer, city] = CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)];
    const num = Math.max(1040, ...orders.map((o) => Number(o.id.split("-")[1]))) + 1;
    const order = {
      id: `ORD-${num}`,
      customer,
      city,
      status: "Received",
      items: pool.map((p) => ({ productId: p.id, qty: 1 + Math.floor(Math.random() * 10) })),
    };
    setOrders((os) => [order, ...os]);
    addLog(`New order ${order.id} from ${customer}`);
  };

  const reset = () => {
    setProducts(seedProducts);
    setOrders(seedOrders);
    setLog([{ t: timeNow(), text: "Demo data reset" }]);
  };

  return (
    <StoreContext.Provider
      value={{ products, orders, log, addProduct, updateProduct, deleteProduct, restock, advanceOrder, createRandomOrder, reset }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
