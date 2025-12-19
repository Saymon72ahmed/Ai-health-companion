import pool from "../config/db.js";

export async function scheduleDose(medication_id, due_at) {
  await pool.query(
    "INSERT INTO medication_doses (medication_id, due_at) VALUES (?,?)",
    [medication_id, due_at]
  );
}

export async function markDose(id, status) {
  const taken = status === "taken" ? new Date() : null;
  await pool.query(
    "UPDATE medication_doses SET status=?, taken_at=? WHERE id=?",
    [status, taken, id]
  );
}

export async function dueDoses(userId, withinMinutes=15) {
  const [rows] = await pool.query(
    `SELECT d.id, d.medication_id, d.due_at, d.status,
            m.name, m.dosage, m.instructions
     FROM medication_doses d
     JOIN medications m ON m.id = d.medication_id
     WHERE m.user_id=? AND d.status IN ('due','scheduled')
       AND d.due_at <= DATE_ADD(UTC_TIMESTAMP(), INTERVAL ? MINUTE)
     ORDER BY d.due_at ASC`,
    [userId, withinMinutes]
  );
  return rows;
}
