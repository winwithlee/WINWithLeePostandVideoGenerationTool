/**
 * Core types shared across the Ruflo framework.
 *
 * Architecture (increment 1 in bold is implemented; the rest is roadmap):
 *
 *   User --> **Ruflo (CLI/MCP)** --> **Router** --> Swarm --> **Agents** --> **Memory** --> **LLM Providers**
 *                                 ^                                |
 *                                 +---- Learning Loop <-------------+
 */

/** A unit of work handed to Ruflo by a caller (CLI, MCP client, HTTP client, ...). */
export interface AgentTask {
  /** Task category, used by the Router to find agents that can handle it (e.g. "social-post"). */
  type: string;
  /** The raw input/topic/prompt for the task. */
  input: string;
  /** Optional style/tone hint the Router uses to pick between multiple candidate agents. */
  style?: string;
}

/** What an Agent hands back after doing its work. */
export interface AgentResult {
  agentId: string;
  output: string;
  meta?: Record<string, unknown>;
}

/** An LLM backend an Agent can call. Kept abstract so providers other than Gemini can be added later. */
export interface LLMProvider {
  id: string;
  generateText(prompt: string): Promise<string>;
}

/** A single specialist worker. Increment 2 (Swarm) will run several of these concurrently and score the results. */
export interface Agent {
  id: string;
  description: string;
  /** Whether this agent is a valid candidate for the given task. */
  canHandle(task: AgentTask): boolean;
  /** Optional finer-grained match used by the Router to break ties between multiple candidates (e.g. by requested style). */
  matchesStyle?(task: AgentTask): boolean;
  run(task: AgentTask, provider: LLMProvider): Promise<AgentResult>;
}

export type Feedback = 'up' | 'down';

/** A persisted record of one run, stored in Memory so the (future) Learning Loop can use it. */
export interface MemoryRecord {
  id: string;
  timestamp: string;
  task: AgentTask;
  agentId: string;
  output: string;
  feedback: Feedback | null;
}

/** Persistence boundary for Memory. Increment 1 ships a JSON-file implementation; swap in SQLite/Postgres later without touching callers. */
export interface MemoryStore {
  save(record: MemoryRecord): Promise<void>;
  list(limit?: number): Promise<MemoryRecord[]>;
  get(id: string): Promise<MemoryRecord | undefined>;
  setFeedback(id: string, feedback: Feedback): Promise<MemoryRecord>;
}
