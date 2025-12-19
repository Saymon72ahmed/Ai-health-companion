// /backend/src/controllers/ai.controller.js
import { callAIText, callAIJson, symptomSchema } from "../services/ai.service.js";

function tryParseJSON(s) {
  if (!s) return null;
  try { return JSON.parse(s); } catch {}
  const a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a !== -1 && b !== -1 && b > a) {
    try { return JSON.parse(s.slice(a, b + 1)); } catch {}
  }
  return null;
}

/* ------------------------------ CHAT ------------------------------ */
export async function chatWithAI(req, res) {
  try {
    const { message = "", history = [] } = req.body || {};
    const system =
      "You are a friendly wellness assistant. Keep advice practical, motivational, and SAFE. " +
      "You are not a doctor—suggest consulting professionals for diagnosis or emergencies.";

    const messages = [
      { role: "system", content: system },
      ...history.map(h => ({ role: h.role, content: h.content })),
      { role: "user", content: message }
    ];

    const text = await callAIText(messages);
    return res.json({ ok: true, text });
  } catch (err) {
    console.error("chatWithAI error:", err);
    return res.status(500).json({ ok: false, error: err.message || "chat_failed" });
  }
}

/* ------------------------- SYMPTOM CHECK ------------------------- */
export async function checkSymptoms(req, res) {
  try {
    const { symptomsText = "", symptoms = [], extra = "" } = req.body || {};
    const combined = symptomsText || [symptoms.join(", "), extra].filter(Boolean).join(". ");

    const system =
      "Return a concise, NON-DIAGNOSTIC summary of possible conditions for the provided symptoms. " +
      "Output STRICT JSON ONLY matching this schema: " +
      `{"items":[{"condition":"string","likelihood":"low|medium|high","triage":"self-care|see GP|urgent","note":"string"}]}`;

    const messages = [
      { role: "system", content: system },
      { role: "user", content: combined }
    ];

    const raw = await callAIJson(messages, { jsonSchema: symptomSchema });
    const parsed = tryParseJSON(raw);

    if (parsed?.items) return res.json({ ok: true, items: parsed.items });
    return res.json({ ok: true, text: raw });
  } catch (err) {
    console.error("checkSymptoms error:", err);
    return res.status(500).json({ ok: false, error: err.message || "symptom_failed" });
  }
}
