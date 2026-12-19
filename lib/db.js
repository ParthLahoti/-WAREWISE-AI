import { Pool } from "pg";
import { initialState } from "./warehouse.js";

let pool, ready;
async function init() {
  await pool.query("CREATE TABLE IF NOT EXISTS warehouse (id integer PRIMARY KEY, revision integer NOT NULL, data jsonb NOT NULL)");
  await pool.query("INSERT INTO warehouse VALUES (1, 1, $1) ON CONFLICT (id) DO NOTHING", [initialState()]);
}
export async function database() {
  if (!process.env.DATABASE_URL) throw new Error("Missing database configuration");
  pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max:4, connectionTimeoutMillis:5000 });
  ready ??= init().catch(error=>{ready=null;throw error});
  await ready;
  return pool;
}
