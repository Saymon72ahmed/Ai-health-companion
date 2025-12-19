// backend/src/routes/ai.routes.js
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  chatWithAI,
  checkSymptoms,
  generatePlan,
} from "../controllers/ai.controller.js";

const router = Router();

// All AI endpoints require a valid JWT
router.post("/chat", requireAuth, chatWithAI);
router.post("/symptom/check", requireAuth, checkSymptoms);
router.post("/plan/generate", requireAuth, generatePlan);

export default router;
