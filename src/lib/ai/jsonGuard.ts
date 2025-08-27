/**
 * JSON Guard - Safe JSON extraction and parsing
 */

export function extractFirstJSON(text: string): string | null {
  // Cari JSON object pertama dengan {...}
  const objectMatch = text.match(/\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/);
  if (objectMatch) {
    return objectMatch[0];
  }

  // Cari JSON array pertama dengan [...]
  const arrayMatch = text.match(/\[[^\[\]]*(?:\[[^\[\]]*\][^\[\]]*)*\]/);
  if (arrayMatch) {
    return arrayMatch[0];
  }

  return null;
}

export function safeParseJSON(text: string): any {
  try {
    // Coba parse langsung
    return JSON.parse(text);
  } catch (firstError) {
    // Coba ekstrak JSON pertama
    const extracted = extractFirstJSON(text);
    if (extracted) {
      try {
        return JSON.parse(extracted);
      } catch (secondError) {
        throw new Error(`JSON parse gagal: ${firstError instanceof Error ? firstError.message : String(firstError)}. Ekstraksi juga gagal: ${secondError instanceof Error ? secondError.message : String(secondError)}`);
      }
    }
    throw new Error(`JSON parse gagal dan tidak ada JSON yang bisa diekstrak: ${firstError instanceof Error ? firstError.message : String(firstError)}`);
  }
}

export function validateJSONResponse(text: string | undefined | null): string {
  if (!text) {
    throw new Error("Response kosong dari AI");
  }
  return text.trim();
}