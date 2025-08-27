import { GoogleGenAI, Type } from "@google/genai";
import { safeParseJSON, validateJSONResponse } from "./jsonGuard";

export async function smokeTestGenAI() {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) throw new Error("VITE_GEMINI_API_KEY tidak ditemukan.");

  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: import.meta.env.VITE_GEMINI_MODEL ?? "gemini-2.5-flash",
    contents: [
      {
        role: "user",
        parts: [{ text: "Katakan 'pong' satu kata saja dalam format JSON." }]
      }
    ],
    config: {
      // Memastikan JSON minimal agar parsing mudah:
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: { reply: { type: Type.STRING } },
        required: ["reply"]
      },
      temperature: 0.2
    }
  });

  const text = validateJSONResponse(response.text);
  return safeParseJSON(text);      // { reply: "pong" }
}