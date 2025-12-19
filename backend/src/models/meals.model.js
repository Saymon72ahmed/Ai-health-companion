import { pool } from "../config/db.js";
export async function saveMeal(user_id, payload) {
  await pool.query(
    "INSERT INTO medical_logs(user_id,type,payload) VALUES (?,?,?)",
    [user_id, "meal", JSON.stringify(payload)]
  );
}
export async function listMeals(user_id) {
  const [rows] = await pool.query(
    "SELECT id,payload,created_at FROM medical_logs WHERE user_id=? AND type='meal' ORDER BY id DESC",
    [user_id]
  );
  return rows;
}
