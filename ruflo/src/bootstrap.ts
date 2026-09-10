import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { config as loadDotenv } from 'dotenv';

import { Router } from './router.js';
import { Ruflo } from './ruflo.js';
import { GeminiProvider } from './llm/geminiProvider.js';
import { JsonFileMemoryStore } from './memory/jsonFileMemoryStore.js';
import { socialPostAgents } from './agents/socialPostAgents.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** Wires up the default Ruflo instance shared by the CLI and the server. */
export function createRuflo(): Ruflo {
  loadDotenv({ path: join(__dirname, '..', '.env'), quiet: true });

  const router = new Router(socialPostAgents());
  const provider = new GeminiProvider();
  const memory = new JsonFileMemoryStore(join(__dirname, '..', 'data', 'memory.json'));

  return new Ruflo(router, provider, memory);
}
