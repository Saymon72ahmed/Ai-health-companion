import { createMedication, listMedications, deleteMedication, getMedication } from "../models/medications.model.js";
import { scheduleDose, dueDoses, markDose } from "../models/doses.model.js";

// naive scheduler: generate today+tomorrow doses for a med
async function seedDoses(med) {
  const tzOffset = new Date().getTimezoneOffset(); // minutes
  const days = [0,1]; // today & tomorrow
  for (const addDay of days) {
    const d = new Date();
    d.setDate(d.getDate()+addDay);
    const dow = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()];
    if (!med.days.includes(dow)) continue;

    for (const hhmm of med.times) {
      const [H,M] = hhmm.split(":").map(Number);
      const local = new Date(d.getFullYear(), d.getMonth(), d.getDate(), H, M, 0);
      // store in UTC
      const utc = new Date(local.getTime() - tzOffset*60000);
      await scheduleDose(med.id, utc);
    }
  }
}

export async function addMedication(req, res) {
  const id = await createMedication(req.user.id, req.body);
  const med = await getMedication(id);
  await seedDoses(med);
  res.json({ id });
}

export async function listMyMeds(req, res) {
  const data = await listMedications(req.user.id);
  res.json(data);
}

export async function removeMedication(req, res) {
  await deleteMedication(req.user.id, req.params.id);
  res.json({ ok: true });
}

export async function listDue(req, res) {
  const within = Number(req.query.within || 15);
  const data = await dueDoses(req.user.id, within);
  res.json(data);
}

export async function completeDose(req, res) {
  const { id } = req.params;
  const { status = "taken" } = req.body; // taken | missed
  await markDose(id, status);
  res.json({ ok: true });
}
