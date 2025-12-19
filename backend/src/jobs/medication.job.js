import pool from "../config/db.js";

// run every 2 minutes (called from server.js or a cron)
export async function medicationTick() {
  // mark upcoming as 'due' (next 15 min)
  await pool.query(`
    UPDATE medication_doses
    SET status='due'
    WHERE status='scheduled'
      AND due_at <= DATE_ADD(UTC_TIMESTAMP(), INTERVAL 15 MINUTE)
  `);

  // mark overdue (>2h) as 'missed'
  await pool.query(`
    UPDATE medication_doses
    SET status='missed'
    WHERE status IN ('scheduled','due')
      AND due_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 HOUR)
  `);
}
