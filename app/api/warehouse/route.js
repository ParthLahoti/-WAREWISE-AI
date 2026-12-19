import { database } from "@/lib/db";
import { applyAction, WarehouseError } from "@/lib/warehouse";
export const dynamic = "force-dynamic";
const reply = (body,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
const unavailable = ()=>reply({error:"Warehouse database unavailable."},503);
const conflict = ()=>reply({error:"Stock or orders changed. Review the refreshed data and retry."},409);

export async function GET() {
  try {
    const db = await database();
    return reply((await db.query("SELECT revision,data FROM warehouse WHERE id=1")).rows[0]);
  } catch { return unavailable(); }
}

export async function POST(request) {
  if (!process.env.WAREHOUSE_KEY || request.headers.get("authorization") !== "Bearer " + process.env.WAREHOUSE_KEY)
    return reply({error:"Check your warehouse access key."},401);
  const body = await request.json().catch(()=>null);
  if (!Number.isSafeInteger(body?.revision) || !body.action || (body.action.type==="update" && typeof body.action.patch!=="object"))
    return reply({error:"Invalid request."},400);
  try {
    const db = await database();
    const current = (await db.query("SELECT data FROM warehouse WHERE id=1 AND revision=$1",[body.revision])).rows[0];
    if (!current) return conflict();
    const next = applyAction(current.data, body.action);
    // A single versioned write makes picking and stock deduction indivisible.
    const result = await db.query("UPDATE warehouse SET data=$1, revision=revision+1 WHERE id=1 AND revision=$2 RETURNING data,revision",[next,body.revision]);
    return result.rowCount ? reply(result.rows[0]) : conflict();
  } catch (error) {
    if (error instanceof WarehouseError) return reply({error:error.message},400);
    return unavailable();
  }
}
