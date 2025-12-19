import pool from "../config/db.js";

// bit helpers for days-of-week (Mon..Sun -> 1..64)
export const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
export const daysToMask = (daysArr=[]) =>
  DAYS.reduce((m, d, i) => m | (daysArr.includes(d) ? (1<<i) : 0), 0) || 127;
export const maskToDays = (mask=127) =>
  DAYS.filter((d, i)=> (mask & (1<<i)) !== 0);

export async function createMedication(userId, med) {
  const [r] = await pool.query(
    "INSERT INTO medications (user_id, name, dosage, instructions, start_date, end_date, days_mask) VALUES (?,?,?,?,?,?,?)",
    [userId, med.name, med.dosage || null, med.instructions || null, med.start_date, med.end_date || null, daysToMask(med.days || [])]
  );
  for (const t of med.times || []) {
    await pool.query("INSERT INTO medication_times (medication_id, time_hhmm) VALUES (?,?)", [r.insertId, t]);
  }
  return r.insertId;
}

export async function listMedications(userId) {
  const [rows] = await pool.query(
    "SELECT * FROM medications WHERE user_id=? ORDER BY id DESC",
    [userId]
  );
  for (const med of rows) {
    const [times] = await pool.query("SELECT time_hhmm FROM medication_times WHERE medication_id=? ORDER BY time_hhmm", [med.id]);
    med.times = times.map(t => t.time_hhmm);
    med.days = maskToDays(med.days_mask);
  }
  return rows;
}

export async function deleteMedication(userId, id) {
  await pool.query("DELETE FROM medications WHERE id=? AND user_id=?", [id, userId]);
}

export async function getMedication(id) {
  const [[med]] = await pool.query("SELECT * FROM medications WHERE id=?", [id]);
  if (!med) return null;
  const [times] = await pool.query("SELECT time_hhmm FROM medication_times WHERE medication_id=? ORDER BY time_hhmm", [id]);
  med.times = times.map(t=>t.time_hhmm); med.days = maskToDays(med.days_mask);
  return med;
}
