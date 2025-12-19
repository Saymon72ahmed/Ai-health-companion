export function tdee({ sex = "other", height_cm = 170, weight_kg = 70, dob, activity_level = "sedentary" }) {
  const age = dob ? Math.floor((Date.now() - new Date(dob).getTime()) / (365.25*24*3600*1000)) : 30;
  // Mifflin-St Jeor
  const s = sex === "male" ? 5 : sex === "female" ? -161 : -78;
  const bmr = 10 * Number(weight_kg) + 6.25 * Number(height_cm) - 5 * age + s;
  const mult = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, athlete: 1.9 }[activity_level] || 1.2;
  return Math.round(bmr * mult);
}

export function kcalSplit(tdeeVal, goal) {
  let target = tdeeVal;
  if (goal?.focus === "fat_loss") target -= 300;
  if (goal?.focus === "muscle_gain") target += 250;
  return Math.max(1200, target);
}
