# Ruflo

A general-purpose, self-optimizing agent framework:

```
User --> Ruflo (CLI/MCP) --> Router --> Swarm --> Agents --> Memory --> LLM Providers
                          ^                           |
                          +---- Learning Loop <-------+
```

It's a standalone package (`ruflo/`) inside this repo, not tied to the
post/video generation app one directory up — the generation app is meant
to become one *consumer* of Ruflo later, not the other way around.

## What's implemented (increment 1)

| Stage | Status | Notes |
|---|---|---|
| User entry point | ✅ CLI (`ruflo` command) | MCP server — roadmap |
| Router | ✅ | Picks one agent per task, matching `style` against each agent's keywords, falling back to the first registered agent for that task type |
| Swarm | ⏳ roadmap | Today the Router picks a single agent; Swarm will run every matching agent concurrently and score the results instead |
| Agents | ✅ | Three `social-post` agents with different prompting strategies (concise/punchy, detailed/story, playful/humor) |
| Memory | ✅ | Every run is persisted (`ruflo/data/memory.json`), including optional 👍/👎 feedback |
| LLM Providers | ✅ | Gemini (`@google/genai`), behind a generic `LLMProvider` interface so other providers can be added later |
| Learning Loop | ⏳ roadmap | Feedback is captured now; nothing yet reads it back to change routing/agent behavior |
| Backend | ✅ | Small Express server (`src/server.ts`) exposing the same core over HTTP, so Memory is shared across CLI/HTTP callers |

The Memory store persists to a JSON file (`ruflo/data/memory.json`) behind
a `MemoryStore` interface — swapping in SQLite or Postgres later is a
one-file change, without touching the Router, Agents, or callers.

## Setup

```sh
cd ruflo
npm install
cp .env.example .env   # then put your Gemini API key in .env
```

## Using the CLI

```sh
npm run cli -- run --type social-post --input "launching our new app" --style concise
npm run cli -- run --type social-post --input "our team's origin story" --style story
npm run cli -- agents
npm run cli -- history
npm run cli -- feedback <id> up
```

## Running the backend

```sh
npm run server
# POST   http://localhost:8787/api/run        { "type": "social-post", "input": "...", "style": "concise" }
# GET    http://localhost:8787/api/agents
# GET    http://localhost:8787/api/history
# POST   http://localhost:8787/api/feedback/:id  { "feedback": "up" }
```

## Roadmap (not implemented yet)

- **Swarm**: run every agent that `canHandle()` a task concurrently, score
  the candidate outputs (e.g. with a judge LLM call or simple heuristics),
  and return/store the winner plus the runner-ups.
- **Learning Loop**: read accumulated `feedback` from Memory and use it to
  adjust Router weighting (favor agents/styles with more 👍) and/or to
  rewrite agent prompts over time.
- **MCP server**: expose `run` / `history` / `feedback` as MCP tools so any
  MCP-compatible client (not just this CLI) can drive Ruflo.
- **Durable storage**: swap `JsonFileMemoryStore` for a SQLite- or
  Postgres-backed `MemoryStore` implementation once multiple server
  instances need to share Memory.
