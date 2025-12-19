import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { me, updateProfile } from "../controllers/users.controller.js";
const r = Router();
r.get("/me", requireAuth, me);
r.put("/me/profile", requireAuth, updateProfile);
export default r;
