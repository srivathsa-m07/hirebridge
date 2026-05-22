import { GoogleGenerativeAI } from '@google/generative-ai';
import { logger } from '../utils/logger';

const DEFAULT_MODEL = 'gemini-1.5-flash';

export function getGeminiModel() {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;
  try {
    const client = new GoogleGenerativeAI(key);
    return client.getGenerativeModel({ model: process.env.GEMINI_MODEL || DEFAULT_MODEL });
  } catch (e) {
    logger.warn('gemini_init_failed', { err: e instanceof Error ? e.message : String(e) });
    return null;
  }
}

export async function generateJsonText(prompt: string): Promise<string | null> {
  const model = getGeminiModel();
  if (!model) return null;
  try {
    const res = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.35,
        maxOutputTokens: 2048,
      },
    });
    const text = res.response.text();
    return text?.trim() || null;
  } catch (e) {
    logger.warn('gemini_generate_failed', { err: e instanceof Error ? e.message : String(e) });
    return null;
  }
}
