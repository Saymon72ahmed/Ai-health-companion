import { pool } from "../config/db.js";
export async function createSession(user_id, title = null) {
  const [r] = await pool.query("INSERT INTO chat_sessions(user_id,title) VALUES (?,?)", [
    user_id,
    title
  ]);
  return r.insertId;
}
export async function addMessage(session_id, role, content) {
  await pool.query(
    "INSERT INTO chat_messages(session_id,role,content) VALUES (?,?,?)",
    [session_id, role, content]
  );
}
export async function listMessages(session_id) {
  const [rows] = await pool.query(
    "SELECT role,content,created_at FROM chat_messages WHERE session_id=? ORDER BY id ASC",
    [session_id]
  );
  return rows;
}
