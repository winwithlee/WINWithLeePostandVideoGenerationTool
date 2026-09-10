import express from 'express';
import { createRuflo } from './bootstrap.js';

/**
 * The lightweight backend from the architecture diagram: a thin HTTP
 * surface over the same Ruflo core the CLI uses, so Memory is shared and
 * consistent no matter which entry point a caller uses.
 */
const app = express();
app.use(express.json());

const ruflo = createRuflo();

app.get('/api/agents', (_req, res) => {
  res.json(ruflo.agents().map((a) => ({ id: a.id, description: a.description })));
});

app.post('/api/run', async (req, res) => {
  const { type, input, style } = req.body ?? {};
  if (typeof type !== 'string' || typeof input !== 'string') {
    res.status(400).json({ error: 'body must include string fields "type" and "input"' });
    return;
  }
  try {
    const record = await ruflo.run({ type, input, style: typeof style === 'string' ? style : undefined });
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

app.get('/api/history', async (req, res) => {
  const limit = req.query.limit ? Number(req.query.limit) : undefined;
  res.json(await ruflo.history(limit));
});

app.post('/api/feedback/:id', async (req, res) => {
  const { feedback } = req.body ?? {};
  if (feedback !== 'up' && feedback !== 'down') {
    res.status(400).json({ error: 'body must include "feedback": "up" | "down"' });
    return;
  }
  try {
    const record = await ruflo.recordFeedback(req.params.id, feedback);
    res.json(record);
  } catch (err) {
    res.status(404).json({ error: (err as Error).message });
  }
});

const port = Number(process.env.RUFLO_PORT ?? 8787);
app.listen(port, () => {
  console.log(`Ruflo backend listening on http://localhost:${port}`);
});
