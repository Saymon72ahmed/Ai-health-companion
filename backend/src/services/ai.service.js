// /backend/src/services/ai.service.js
import { getGeminiModel, getGeminiTextModel } from "../config/gemini.js";

/* ------------------------ JSON Schema for Symptom ------------------------ */
export const symptomSchema = {
  type: "array",
  items: {
    type: "object",
    properties: {
      condition: { type: "string" },
      likelihood: { type: "string" }, // Low | Medium | High
      triage: { type: "string" },     // self-care | see GP | urgent
      note: { type: "string" }
    },
    required: ["condition", "likelihood"]
  }
};

/* ----------------------------- Prompt Builder ---------------------------- */
function buildPrompt(messages, jsonSchema) {
  const system =
    messages.find((m) => m.role === "system")?.content ||
    "You are a careful wellness assistant. Provide safe, non-diagnostic guidance.";

  const userBlocks = messages
    .filter((m) => m.role === "user")
    .map((m) =>
      typeof m.content === "string" ? m.content : JSON.stringify(m.content)
    )
    .join("\n\n");

  const schemaText = jsonSchema
    ? `Return ONLY valid JSON that conforms to this JSON Schema:\n${JSON.stringify(
        jsonSchema,
        null,
        2
      )}\n`
    : "";

  return `${system}\n\n${schemaText}User input:\n${userBlocks}`;
}

/* --------------------------- Free-text (chat) ---------------------------- */
export async function callAIText(messages) {
  const prompt = buildPrompt(messages);
  const model = getGeminiTextModel();

  try {
    const result = await model.generateContent(prompt);
    const text = await result.response.text();
    if (!text) throw new Error("Empty completion from Gemini (text)");
    return text.trim();
  } catch (e) {
    console.error("[Gemini chat error]", e?.response?.data || e.message || e);
    // Fallback so frontend gets a safe response
    return "⚠️ AI service is temporarily unavailable. Please try again later.";
  }
}

/* --------------------------- Structured JSON ----------------------------- */
export async function callAIJson(messages, { jsonSchema } = {}) {
  const prompt = buildPrompt(messages, jsonSchema);
  const model = getGeminiModel();

  try {
    const result = await model.generateContent(prompt);
    const text = await result.response.text();
    if (!text) throw new Error("Empty completion from Gemini (JSON)");
    return text.trim();
  } catch (e) {
    console.error("[Gemini JSON error]", e?.response?.data || e.message || e);
    // Return safe fallback JSON to avoid frontend crashes
    return JSON.stringify([{ condition: "Unknown", likelihood: "low", triage: "see GP", note: "Service unavailable" }]);
  }
}
