import { addVital, listVitals } from "../models/vitals.model.js";
import { saveMeal, listMeals } from "../models/meals.model.js";
import { saveWorkout, listWorkouts } from "../models/workouts.model.js";
import { saveSleep, listSleep } from "../models/sleep.model.js";

export async function postVital(req, res) {
  await addVital(req.user.id, req.body); res.json({ ok: true });
}
export async function getVitals(req, res) {
  res.json(await listVitals(req.user.id));
}
export async function postMeal(req, res) {
  await saveMeal(req.user.id, req.body); res.json({ ok: true });
}
export async function getMeals(req, res) {
  res.json(await listMeals(req.user.id));
}
export async function postWorkout(req, res) {
  await saveWorkout(req.user.id, req.body); res.json({ ok: true });
}
export async function getWorkouts(req, res) {
  res.json(await listWorkouts(req.user.id));
}
export async function postSleep(req, res) {
  await saveSleep(req.user.id, req.body); res.json({ ok: true });
}
export async function getSleep(req, res) {
  res.json(await listSleep(req.user.id));
}
