import type { Agent, AgentTask } from './types.js';

/**
 * Picks one agent to handle a task.
 *
 * Increment 1 routing rule: among the agents that declare they can handle
 * this task.type, prefer one whose style keywords match task.style; fall
 * back to the first registered agent for that type otherwise.
 *
 * Roadmap: once Swarm ships, the Router's job shifts from "pick one agent"
 * to "pick the candidate set to run concurrently", and its choices get fed
 * by the Learning Loop instead of this static keyword match.
 */
export class Router {
  constructor(private readonly agents: Agent[]) {}

  selectAgent(task: AgentTask): Agent {
    const candidates = this.agents.filter((a) => a.canHandle(task));
    if (candidates.length === 0) {
      throw new Error(`No agent registered for task type "${task.type}".`);
    }

    const styled = candidates.find((a) => a.matchesStyle?.(task));
    return styled ?? candidates[0];
  }

  listAgents(): Agent[] {
    return [...this.agents];
  }
}
