// /backend/src/config/gemini.js
import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "./env.js";

if (!env.GEMINI_API_KEY) {
  throw new Error("❌ GEMINI_API_KEY is missing in .env");
}

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);

/**
 * JSON-oriented Gemini model.
 * Use for endpoints that require STRICT JSON (e.g., plan/symptom).
 */
export function getGeminiModel(model = env.GEMINI_MODEL || "gemini-2.5-flash") {
  return genAI.getGenerativeModel({
    model,
    generationConfig: {
      temperature: 0.3, // lower temp for reliability
      maxOutputTokens: 2048,
      responseMimeType: "application/json"
    }
  });
}

/**
 * Free-text Gemini model.
 * Use for chat, motivational advice, open Q&A.
 */
export function getGeminiTextModel(model = env.GEMINI_MODEL || "gemini-2.5-flash") {
  return genAI.getGenerativeModel({
    model,
    generationConfig: {
      temperature: 0.6, // more creativity
      maxOutputTokens: 1024
    }
  });
}

/**
 * Simple wrapper for one-shot free text generation.
 * @param {string} prompt
 * @param {object} opts
 */
export async function genText(prompt, { model = env.GEMINI_MODEL || "gemini-2.5-flash" } = {}) {
  const m = getGeminiTextModel(model);
  const resp = await m.generateContent(prompt);
  return resp?.response?.text() ?? "";
}
