"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";

const StoreContext = createContext(null);
const endpoint = "/api/warehouse";

export function StoreProvider({ children }) {
  const [snapshot, setSnapshot] = useState(null);
  const [error, setError] = useState("");
  const saving = useRef(false);
  const accept = next => setSnapshot(old => !old || next.revision > old.revision ? next : old);

  async function refresh() {
    try {
      const res = await fetch(endpoint, {cache:"no-store"});
      if (!res.ok) throw new Error();
      accept(await res.json());
      setError(old => old.startsWith("Connection lost") ? "" : old);
    } catch { setError("Connection lost. Retrying in a few seconds."); }
  }

  useEffect(() => {
    refresh();
    const timer = setInterval(() => { if (!document.hidden) refresh(); }, 8000);
    window.addEventListener("focus", refresh);
    return () => { clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, []);

  async function send(action) {
    if (saving.current) return false;
    const key = sessionStorage.getItem("warehouse-key") || window.prompt("Enter your warehouse access key to edit this shared demo.");
    if (!key) return false;
    saving.current = true;
    try {
      const response = await fetch(endpoint, {
        method:"POST",
        headers:{"Content-Type":"application/json",Authorization:"Bearer "+key.trim()},
        body:JSON.stringify({revision:snapshot.revision, action})
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status===401) sessionStorage.removeItem("warehouse-key");
        if (response.status===409) await refresh();
        setError(result.error);
        return false;
      }
      sessionStorage.setItem("warehouse-key",key.trim());
      accept(result);
      setError("");
      return true;
    } catch {
      setError("Could not confirm save. Refresh before retrying.");
      return false;
    } finally {saving.current = false;}
  }

  if (!snapshot) return <main className="p-8">{error || "Loading warehouse…"}</main>;
  return (
    <StoreContext.Provider value={{
      ...snapshot.data,
      addProduct: product=>send({type:"add",product}),
      updateProduct: (id,patch)=>send({type:"update",id,patch}),
      deleteProduct: id=>send({type:"delete",id}),
      restock: (id,amount)=>send({type:"restock",id,amount}),
      advanceOrder: id=>send({type:"advance",id}),
      createRandomOrder: ()=>send({type:"simulate"}),
      reset: ()=>{if(window.confirm("Reset all shared demo data for everyone?")) send({type:"reset"});}
    }}>
      {error && <div role="alert" className="fixed bottom-4 left-4 right-4 z-50 panel p-4 text-red-300">{error} <button className="btn" onClick={()=>setError("")}>Dismiss</button></div>}
      {children}
    </StoreContext.Provider>
  );
}
export const useStore = () => useContext(StoreContext);
