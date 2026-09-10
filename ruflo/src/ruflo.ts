import { Router } from './router.js';
import { newRecordId } from './memory/jsonFileMemoryStore.js';
import type { AgentTask, Feedback, LLMProvider, MemoryRecord, MemoryStore } from './types.js';

/**
 * Ties Router + Agents + Memory + an LLM Provider into the single entry
 * point that the CLI, MCP server, and HTTP server all call through.
 *
 * This is "Ruflo" from the architecture diagram, minus the Swarm and
 * Learning Loop stages (roadmap — see ruflo/README.md).
 */
export class Ruflo {
  constructor(
    private readonly router: Router,
    private readonly provider: LLMProvider,
    private readonly memory: MemoryStore,
  ) {}

  async run(task: AgentTask): Promise<MemoryRecord> {
    const agent = this.router.selectAgent(task);
    const result = await agent.run(task, this.provider);

    const record: MemoryRecord = {
      id: newRecordId(),
      timestamp: new Date().toISOString(),
      task,
      agentId: result.agentId,
      output: result.output,
      feedback: null,
    };
    await this.memory.save(record);
    return record;
  }

  history(limit?: number): Promise<MemoryRecord[]> {
    return this.memory.list(limit);
  }

  recordFeedback(id: string, feedback: Feedback): Promise<MemoryRecord> {
    // Stored for the future Learning Loop increment, which will use this
    // signal to shift Router/Swarm weighting toward agents that get 👍.
    return this.memory.setFeedback(id, feedback);
  }

  agents() {
    return this.router.listAgents();
  }
}
