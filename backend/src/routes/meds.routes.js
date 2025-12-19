import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { addMedication, listMyMeds, removeMedication, listDue, completeDose } from "../controllers/meds.controller.js";

const r = Router();
r.use(requireAuth);

// CRUD
r.get("/", listMyMeds);
r.post("/", addMedication);
r.delete("/:id", removeMedication);

// reminders
r.get("/due", listDue);               // ?within=15 (minutes)
r.post("/dose/:id", completeDose);    // body: {status: "taken"|"missed"}

export default r;
