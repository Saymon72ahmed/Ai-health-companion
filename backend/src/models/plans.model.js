import { pool } from "../config/db.js";
export async function savePlan(user_id, kind, plan) {
  const [r] = await pool.query(
    "INSERT INTO plans(user_id,kind,plan) VALUES (?,?,?)",
    [user_id, kind, JSON.stringify(plan)]
  );
  return r.insertId;
}
export async function getPlan(id) {
  const [rows] = await pool.query("SELECT * FROM plans WHERE id=?", [id]);
  return rows[0];
}
