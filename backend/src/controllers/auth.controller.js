import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { findUserByEmail, createUser } from "../models/users.model.js";

export async function register(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "email/password required" });
  const exists = await findUserByEmail(email);
  if (exists) return res.status(409).json({ error: "email exists" });
  const password_hash = await bcrypt.hash(password, 10);
  const id = await createUser(email, password_hash);
  const token = jwt.sign({ id, email }, env.JWT_SECRET, { expiresIn: "7d" });
  res.json({ token });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await findUserByEmail(email);
  if (!user) return res.status(401).json({ error: "invalid credentials" });
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: "invalid credentials" });
  const token = jwt.sign({ id: user.id, email }, env.JWT_SECRET, { expiresIn: "7d" });
  res.json({ token });
}
