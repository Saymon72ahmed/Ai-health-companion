import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  postVital, getVitals,
  postMeal, getMeals,
  postWorkout, getWorkouts,
  postSleep, getSleep
} from "../controllers/health.controller.js";

const r = Router();
r.use(requireAuth);
r.post("/vitals", postVital);
r.get("/vitals", getVitals);
r.post("/meals", postMeal);
r.get("/meals", getMeals);
r.post("/workouts", postWorkout);
r.get("/workouts", getWorkouts);
r.post("/sleep", postSleep);
r.get("/sleep", getSleep);
export default r;
