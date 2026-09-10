import { GoogleGenAI } from '@google/genai';
import type { LLMProvider } from '../types.js';

/**
 * Wraps Google's Gemini API behind the generic LLMProvider interface so the
 * Router/Agents never depend on a specific vendor SDK. Adding another
 * provider (OpenAI, Anthropic, a local model, ...) means writing one more
 * class like this one.
 */
export class GeminiProvider implements LLMProvider {
  readonly id = 'gemini-2.5-flash';
  private client: GoogleGenAI | undefined;

  constructor(private readonly apiKey: string | undefined = process.env.GEMINI_API_KEY ?? process.env.API_KEY) {}

  // Constructed lazily so commands that never call generateText (e.g. `ruflo
  // agents`, `ruflo history`) don't require an API key to be configured.
  private getClient(): GoogleGenAI {
    if (!this.apiKey) {
      throw new Error(
        'GEMINI_API_KEY (or API_KEY) environment variable not set. Copy ruflo/.env.example to ruflo/.env and fill it in.',
      );
    }
    this.client ??= new GoogleGenAI({ apiKey: this.apiKey });
    return this.client;
  }

  async generateText(prompt: string): Promise<string> {
    const response = await this.getClient().models.generateContent({
      model: this.id,
      contents: prompt,
    });
    return response.text ?? '';
  }
}
