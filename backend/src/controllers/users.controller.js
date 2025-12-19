import { getProfile, upsertProfile } from "../models/users.model.js";

export async function me(req, res) {
  const profile = await getProfile(req.user.id);
  res.json({ id: req.user.id, email: req.user.email, profile: profile || null });
}

export async function updateProfile(req, res) {
  await upsertProfile(req.user.id, req.body);
  res.json({ ok: true });
}
