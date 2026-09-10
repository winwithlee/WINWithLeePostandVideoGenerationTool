// Small backend proxy for the Claude API.
//
// The frontend is a plain browser app — anything baked into its bundle
// (like the old GEMINI_API_KEY did for the Gemini SDK) can be read out of
// devtools by any visitor. This server holds ANTHROPIC_API_KEY instead and
// is the only thing that talks to Anthropic; the browser only ever calls
// this server's own /api routes.
import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import Anthropic from '@anthropic-ai/sdk';

const apiKey = process.env.ANTHROPIC_API_KEY;
if (!apiKey) {
  console.warn(
    'ANTHROPIC_API_KEY is not set — set it in .env.local. /api/post and /api/comments will fail until it is.',
  );
}

const anthropic = new Anthropic({ apiKey });
const MODEL = process.env.CLAUDE_MODEL || 'claude-opus-5';

const app = express();
app.use(express.json({ limit: '1mb' }));

const firstTextBlock = (message) => {
  const block = message.content.find((b) => b.type === 'text');
  return block ? block.text : '';
};

// Claude is asked to reply with only a JSON array, but is still a language
// model, not a JSON API — read tolerantly (first "[" to last "]") rather
// than assuming the whole reply is valid JSON on the nose.
const extractJsonArray = (text) => {
  const start = text.indexOf('[');
  const end = text.lastIndexOf(']');
  if (start === -1 || end === -1 || end < start) {
    throw new Error('No JSON array found in the model response.');
  }
  return JSON.parse(text.slice(start, end + 1));
};

app.post('/api/post', async (req, res) => {
  const { topic, style } = req.body || {};
  if (!topic || !style) {
    return res.status(400).json({ error: 'topic and style are required.' });
  }

  try {
    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content:
            `Topic: "${topic}"\n` +
            `Voice: ${style}\n\n` +
            'Write a short, punchy, highly engaging viral social media post about this topic in the given voice. ' +
            'It MUST explicitly ask the audience to LIKE the post, COMMENT with their opinion, and SHARE it with someone who needs to see it. ' +
            'Reply with the post only, plain text, ready to copy-paste. No markdown, no preamble.',
        },
      ],
    });
    res.json({ post: firstTextBlock(message).trim() });
  } catch (err) {
    console.error('generate post failed:', err);
    res.status(502).json({ error: 'Failed to generate the social media post.' });
  }
});

app.post('/api/comments', async (req, res) => {
  const { topic, post, count } = req.body || {};
  const n = Number(count);
  if (!topic || !post || !Number.isFinite(n) || n <= 0) {
    return res.status(400).json({ error: 'topic, post, and a positive count are required.' });
  }

  try {
    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content:
            `Given this social post about "${topic}":\n---\n${post}\n---\n` +
            `Reply with only a JSON array of exactly ${n} short, realistic comments real users might leave. ` +
            'Vary the tone across supportive, questioning, humorous, and adding-to-the-conversation reactions. ' +
            'No text before or after the array.',
        },
      ],
    });
    const comments = extractJsonArray(firstTextBlock(message));
    res.json({ comments: Array.isArray(comments) ? comments.slice(0, n) : [] });
  } catch (err) {
    console.error('generate comments failed:', err);
    res.status(502).json({ error: 'Failed to generate the comment stack.' });
  }
});

// In production there's no `vite dev` in front of this — serve the built
// app directly so one process (`npm start`) is the whole deployment.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));
app.get(/^(?!\/api\/).*/, (req, res, next) => {
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) next(err);
  });
});

const port = Number(process.env.PORT) || 8787;
app.listen(port, () => {
  console.log(`Claude proxy server listening on http://localhost:${port}`);
});
