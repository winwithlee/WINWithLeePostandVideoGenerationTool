<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1Jcjp2zLE5G909WcudB0BcjLMr0uqdrFw

## Run Locally

**Prerequisites:**  Node.js

Post and comment-stack generation run on Claude (Anthropic); AI image and video
generation still run on Gemini. The Claude API key is never sent to the
browser — it's only read by the small server in `server/`, which the frontend
calls over `/api/...`.

1. Install dependencies:
   `npm install`
2. In [.env.local](.env.local), set:
   - `ANTHROPIC_API_KEY` — your Claude API key (used by `server/index.js`)
   - `GEMINI_API_KEY` — your Gemini API key (used for AI image/video generation)
   - optionally `CLAUDE_MODEL` to override the default model (`claude-opus-5`)
3. Run the app (starts both the Vite dev server and the Claude proxy server):
   `npm run dev:all`

   Or run them separately: `npm run server` in one terminal, `npm run dev` in another.

### Building for production

`npm run build` produces `dist/`, then `npm start` runs `server/index.js`,
which serves the built frontend and the `/api/...` routes from one process.
