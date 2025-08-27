import { GoogleGenAI, Type } from "@google/genai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
if (!apiKey) throw new Error("VITE_GEMINI_API_KEY tidak ditemukan.");
const ai = new GoogleGenAI({ apiKey });

const StrategyPlanSchema = {
  type: Type.OBJECT,
  properties: {
    umkmLevel: { type: Type.STRING, enum: ["mikro","kecil","menengah","besar"] },
    diagnosis: { type: Type.ARRAY, items: { type: Type.STRING } },
    quickWins: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title:  { type: Type.STRING },
          impact: { type: Type.STRING, enum: ["rendah","sedang","tinggi"] },
          effort: { type: Type.STRING, enum: ["rendah","sedang","tinggi"] },
          action: { type: Type.STRING }
        },
        required: ["title","impact","effort","action"]
      },
      minItems: 3, maxItems: 5
    },
    initiatives: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          owner: { type: Type.STRING },
          startMonth: { type: Type.STRING, pattern: "^\\d{4}-\\d{2}$" },
          kpi: { type: Type.STRING },
          target: { type: Type.STRING }
        },
        required: ["title","description","owner","startMonth","kpi","target"]
      },
      minItems: 3, maxItems: 6
    },
    risks: { type: Type.ARRAY, items: { type: Type.STRING } },
    assumptions: { type: Type.ARRAY, items: { type: Type.STRING } },
    dataGaps: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ["umkmLevel","diagnosis","quickWins","initiatives"]
} as const;

const Cashflow30Schema = {
  type: Type.OBJECT,
  properties: {
    levers: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          action: { type: Type.STRING },
          eta: { type: Type.STRING },
          perkiraanDampakRp: { type: Type.STRING }
        },
        required: ["title","action","eta","perkiraanDampakRp"]
      },
      minItems: 3, maxItems: 7
    },
    risks: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ["levers"]
} as const;

const PricingReviewSchema = {
  type: Type.OBJECT,
  properties: {
    skuRecommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          sku: { type: Type.STRING },
          issue: { type: Type.STRING },
          action: { type: Type.STRING },
          perkiraanDampakMarginPct: { type: Type.STRING }
        },
        required: ["sku","issue","action","perkiraanDampakMarginPct"]
      }
    },
    guardrails: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ["skuRecommendations"]
} as const;

const MarketingPlanSchema = {
  type: Type.OBJECT,
  properties: {
    channelAudit: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          channel: { type: Type.STRING },
          findings: { type: Type.STRING },
          action: { type: Type.STRING },
          expectedLiftPct: { type: Type.STRING }
        },
        required: ["channel","findings","action","expectedLiftPct"]
      }
    },
    experiments: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          hypothesis: { type: Type.STRING },
          metric: { type: Type.STRING },
          duration: { type: Type.STRING },
          successCriteria: { type: Type.STRING }
        },
        required: ["name","hypothesis","metric","duration","successCriteria"]
      },
      minItems: 2, maxItems: 4
    }
  },
  required: ["channelAudit","experiments"]
} as const;

interface AICallOptions {
  temperature?: number
  maxOutputTokens?: number
}

async function callGemini(userPrompt: string, schema: any, options: AICallOptions = {}) {
  const response = await ai.models.generateContent({
    model: import.meta.env.VITE_GEMINI_MODEL ?? "gemini-2.5-flash",
    contents: [
      {
        role: "user",
        parts: [{ text: userPrompt }]
      }
    ],
    config: {
      temperature: options.temperature ?? 0.2,
      maxOutputTokens: options.maxOutputTokens ?? 2048,
      responseMimeType: "application/json",
      responseSchema: schema
    }
  });

  const text = response.text || '';
  try {
    return JSON.parse(text);
  } catch {
    // Bila model tergelincir dan mengirim teks, permudah debug:
    throw new Error("AI mengembalikan non‑JSON: " + text.slice(0, 300));
  }
}

export async function generateStrategyPlan(contextJson: unknown, options?: AICallOptions) {
  const userPrompt = `# KONTEKS (JSON)
${JSON.stringify(contextJson, null, 2)}

# TUGAS
Hasilkan rencana tahap 3–6 bulan untuk UMKM di atas:
1) Diagnosis (3–7 poin) ttg profitabilitas, arus kas, efisiensi biaya, dan musiman.
2) 3–5 quick wins (1–4 minggu) lengkap impact/effort dan langkah aksi.
3) 3–6 inisiatif (3–6 bulan) dengan owner, startMonth (YYYY-MM), KPI, target terukur.
4) Sertakan risiko & asumsi.
Keluarkan JSON valid sesuai StrategyPlanSchema.

# ATURAN
- Gunakan data dalam konteks. Jangan mengarang angka baru.
- Satuan: IDR tanpa desimal. Ringkas & actionable.
- WAJIB: Kembalikan hanya JSON valid—tanpa teks lain.`;
  
  return callGemini(userPrompt, StrategyPlanSchema, options);
}

export async function generateCashflowPlan(contextJson: unknown, options?: AICallOptions) {
  const userPrompt = `# KONTEKS (JSON)
${JSON.stringify(contextJson, null, 2)}

# TUGAS
Berikan rencana perbaikan arus kas 30 hari (taktik cepat):
- 3–7 tuas (levers) dengan action, ETA, dan perkiraanDampakRp.
- Risiko yang perlu diantisipasi.
Keluarkan JSON sesuai Cashflow30Schema (tanpa teks di luar JSON).

# ATURAN
- WAJIB: Kembalikan hanya JSON valid—tanpa teks lain.`;
  
  return callGemini(userPrompt, Cashflow30Schema, options);
}

export async function generatePricingReview(contextJson: unknown, options?: AICallOptions) {
  const userPrompt = `# KONTEKS (JSON)
${JSON.stringify(contextJson, null, 2)}

# TUGAS
Identifikasi SKU margin rendah & berikan aksi (penyesuaian harga/COGS/supplier):
- Untuk tiap SKU: issue + action + perkiraanDampakMarginPct (boleh kisaran).
- Sertakan guardrails (contoh: hindari penurunan volume >5%).
Keluarkan JSON valid sesuai PricingReviewSchema.

# ATURAN
- WAJIB: Kembalikan hanya JSON valid—tanpa teks lain.`;
  
  return callGemini(userPrompt, PricingReviewSchema, options);
}

export async function generateMarketingPlan(contextJson: unknown, options?: AICallOptions) {
  const userPrompt = `# KONTEKS (JSON)
${JSON.stringify(contextJson, null, 2)}

# TUGAS
Audit efisiensi kanal pemasaran & usulkan 2–4 eksperimen pertumbuhan:
- Untuk tiap kanal: temuan & action + expectedLiftPct (kisaran).
- Untuk eksperimen: nama, hipotesis, metric, durasi, kriteria sukses.
Keluarkan JSON valid sesuai MarketingPlanSchema.

# ATURAN
- WAJIB: Kembalikan hanya JSON valid—tanpa teks lain.`;
  
  return callGemini(userPrompt, MarketingPlanSchema, options);
}