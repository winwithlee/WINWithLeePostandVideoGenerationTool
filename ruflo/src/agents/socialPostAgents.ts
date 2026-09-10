import type { Agent, AgentResult, AgentTask, LLMProvider } from '../types.js';

/**
 * Three specialist agents for the "social-post" task type, each with a
 * different prompting strategy. The Router picks between them today; the
 * Swarm increment will instead run all matching agents concurrently and
 * score their outputs.
 */

abstract class SocialPostAgent implements Agent {
  abstract id: string;
  abstract description: string;
  /** Style keywords this agent claims, matched against task.style. */
  abstract keywords: string[];

  canHandle(task: AgentTask): boolean {
    return task.type === 'social-post';
  }

  matchesStyle(task: AgentTask): boolean {
    if (!task.style) return false;
    const style = task.style.toLowerCase();
    return this.keywords.some((k) => style.includes(k));
  }

  abstract buildPrompt(task: AgentTask): string;

  async run(task: AgentTask, provider: LLMProvider): Promise<AgentResult> {
    const output = await provider.generateText(this.buildPrompt(task));
    return { agentId: this.id, output, meta: { provider: provider.id } };
  }
}

export class ConcisePunchyAgent extends SocialPostAgent {
  id = 'concise-punchy';
  description = 'Short, punchy, high-urgency posts.';
  keywords = ['concise', 'punchy', 'short', 'urgent'];

  buildPrompt(task: AgentTask): string {
    return `Write a short, punchy, high-urgency viral social media post about "${task.input}". Keep it under 3 sentences. Explicitly ask readers to LIKE, COMMENT, and SHARE. Plain text only, no markdown.`;
  }
}

export class DetailedStorytellerAgent extends SocialPostAgent {
  id = 'detailed-storyteller';
  description = 'Narrative, story-driven posts with more context.';
  keywords = ['detailed', 'story', 'narrative', 'long'];

  buildPrompt(task: AgentTask): string {
    return `Write a story-driven social media post about "${task.input}". Open with a hook, build a short narrative arc, and close by explicitly asking readers to LIKE, COMMENT, and SHARE. Plain text only, no markdown.`;
  }
}

export class PlayfulHumorAgent extends SocialPostAgent {
  id = 'playful-humor';
  description = 'Playful, humorous, meme-adjacent posts.';
  keywords = ['playful', 'funny', 'humor', 'humour', 'meme', 'casual'];

  buildPrompt(task: AgentTask): string {
    return `Write a playful, funny, meme-adjacent social media post about "${task.input}". Keep the tone light and casual, and explicitly ask readers to LIKE, COMMENT, and SHARE. Plain text only, no markdown.`;
  }
}

export const socialPostAgents = (): Agent[] => [
  new ConcisePunchyAgent(),
  new DetailedStorytellerAgent(),
  new PlayfulHumorAgent(),
];
