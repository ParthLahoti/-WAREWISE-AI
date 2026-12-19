import { seedProducts, seedOrders, STATUSES, ROWS, RACKS } from "./data.js";

export class WarehouseError extends Error {}
function check(ok, message) {
  if (!ok) throw new WarehouseError(message);
}

const customers = [
  ["AgroTech Pune", "Pune"], ["Kisan Drones", "Nagpur"], ["RoboLabs Bengaluru", "Bengaluru"],
  ["MakerHub Delhi", "Delhi"], ["GreenRows Jaipur", "Jaipur"], ["Coastal Agri Kochi", "Kochi"],
];
const entry = text => ({t: new Date().toLocaleTimeString("en-IN", {timeZone:"Asia/Kolkata", hour:"2-digit", minute:"2-digit"}), text});
export function initialState() {
  return structuredClone({ products: seedProducts, orders: seedOrders, log: [entry("Warehouse system started")],
    nextProduct: Math.max(...seedProducts.map(p=>p.id))+1 });
}

function bin(value) {
  check(typeof value === "string" && ROWS.includes(value[0]) &&
    Array.from({length:RACKS}, (_,i)=>String(i+1)).includes(value.slice(1)), "Unknown bin.");
  return value;
}

function count(value) {
  check(Number.isSafeInteger(value) && value >= 0 && value <= 10000000, "Enter a valid non-negative quantity.");
  return value;
}

export function applyAction(snapshot, action) {
  const state = structuredClone(snapshot);
  const { products, orders } = state;
  const p = products.find(row => row.id === action.id);
  let message;
  switch (action.type) {
    case "add": {
      const row = action.product;
      check(products.length < 500, "Demo product limit reached.");
      for (const field of ["sku","name","category"]) {
        check(typeof row?.[field] === "string" && row[field].trim() && row[field].length <= 100, "Check product details.");
      }
      check(Number.isFinite(row.daily) && row.daily>=0 && row.daily<=100000, "Invalid daily demand.");
      const sku = row.sku.trim();
      check(!products.some(x=>x.sku.toLowerCase() === sku.toLowerCase()), "Duplicate SKU.");
      products.push({id:state.nextProduct++, sku, name:row.name.trim(), category:row.category.trim(),
        qty:count(row.qty), daily:row.daily, bin:bin(row.bin)});
      message = "Added " + sku;
      break;
    }
    case "update":
      check(p && action.patch, "Product unavailable.");
      if ("qty" in action.patch) p.qty = count(action.patch.qty);
      else p.bin = bin(action.patch.bin);
      message = "Updated " + p.sku;
      break;
    case "restock":
      check(p && count(action.amount)>0, "Invalid restock.");
      p.qty = count(p.qty + action.amount);
      message = "Received " + action.amount + " × " + p.name;
      break;
    case "delete":
      check(p, "Unknown product.");
      check(!orders.some(o=>o.status !== "Shipped" && o.items.some(i=>i.productId===p.id)), "This product is on an open order.");
      state.products = products.filter(x=>x.id!==p.id);
      message = "Removed " + p.sku;
      break;
    case "advance": {
      const order = orders.find(o=>o.id===action.id);
      check(order && order.status!=="Shipped", "Order cannot advance.");
      if (order.status==="Received") {
        for (const line of order.items) {
          const item = products.find(x=>x.id===line.productId);
          check(item && item.qty>=line.qty, "Insufficient stock for " + (item?.name || "removed item"));
          item.qty -= line.qty;
        }
      }
      order.status = STATUSES[STATUSES.indexOf(order.status)+1];
      message = order.id + " → " + order.status;
      break;
    }
    case "simulate": {
      check(products.length && orders.length<500, "Add products or check the order limit.");
      const [customer,city] = customers[Math.floor(Math.random()*customers.length)];
      const id = "ORD-" + (1+Math.max(1040,...orders.map(o=>Number(o.id.slice(4)))));
      const pool = [...products].sort(()=>Math.random()-.5).slice(0,2+Math.floor(Math.random()*3));
      orders.unshift({id,customer,city,status:"Received",items:pool.map(x=>({productId:x.id,qty:1+Math.floor(Math.random()*10)}))});
      message = "New order " + id;
      break;
    }
    case "reset": return initialState();
    default: throw new WarehouseError("Unknown action.");
  }
  state.log = [entry(message), ...state.log.slice(0,29)];
  return state;
}
