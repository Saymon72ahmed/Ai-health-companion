import { pool } from "../config/db.js";

export async function findUserByEmail(email) {
  const [rows] = await pool.query("SELECT * FROM users WHERE email=?", [email]);
  return rows[0];
}
export async function createUser(email, password_hash) {
  const [r] = await pool.query(
    "INSERT INTO users(email,password_hash) VALUES (?,?)",
    [email, password_hash]
  );
  return r.insertId;
}
export async function getProfile(user_id) {
  const [rows] = await pool.query("SELECT * FROM profiles WHERE user_id=?", [user_id]);
  return rows[0];
}
export async function upsertProfile(user_id, data) {
  const [row] = await pool.query("SELECT user_id FROM profiles WHERE user_id=?", [user_id]);
  if (row.length) {
    await pool.query("UPDATE profiles SET ? WHERE user_id=?", [data, user_id]);
  } else {
    await pool.query("INSERT INTO profiles SET ?", [{ user_id, ...data }]);
  }
}
