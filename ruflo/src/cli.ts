#!/usr/bin/env -S npx tsx
import { Command } from 'commander';
import { createRuflo } from './bootstrap.js';

const program = new Command();

program.name('ruflo').description('Self-optimizing agent CLI. User -> Ruflo (CLI/MCP) -> Router -> Agents -> Memory -> LLM Providers.');

program
  .command('run')
  .description('Route a task to the best-fit agent and print its output.')
  .requiredOption('-t, --type <type>', 'task type (currently: social-post)')
  .requiredOption('-i, --input <input>', 'the topic/prompt for the task')
  .option('-s, --style <style>', 'style hint used to pick between agents (e.g. concise, story, funny)')
  .action(async (opts: { type: string; input: string; style?: string }) => {
    const ruflo = createRuflo();
    try {
      const record = await ruflo.run({ type: opts.type, input: opts.input, style: opts.style });
      console.log(`agent:  ${record.agentId}`);
      console.log(`id:     ${record.id}`);
      console.log('---');
      console.log(record.output);
    } catch (err) {
      console.error(`Error: ${(err as Error).message}`);
      process.exitCode = 1;
    }
  });

program
  .command('agents')
  .description('List registered agents and what they handle.')
  .action(() => {
    const ruflo = createRuflo();
    for (const agent of ruflo.agents()) {
      console.log(`${agent.id.padEnd(20)} ${agent.description}`);
    }
  });

program
  .command('history')
  .description('Show past runs from Memory.')
  .option('-n, --limit <n>', 'max records to show', '10')
  .action(async (opts: { limit: string }) => {
    const ruflo = createRuflo();
    const records = await ruflo.history(Number(opts.limit));
    if (records.length === 0) {
      console.log('(no history yet)');
      return;
    }
    for (const r of records) {
      const feedback = r.feedback ? ` [${r.feedback}]` : '';
      console.log(`${r.timestamp}  ${r.id}  ${r.agentId}${feedback}`);
      console.log(`  task: ${r.task.type} / "${r.task.input}"${r.task.style ? ` (style: ${r.task.style})` : ''}`);
    }
  });

program
  .command('feedback <id> <vote>')
  .description('Record up/down feedback on a past run, for the future Learning Loop.')
  .action(async (id: string, vote: string) => {
    if (vote !== 'up' && vote !== 'down') {
      console.error('vote must be "up" or "down"');
      process.exitCode = 1;
      return;
    }
    const ruflo = createRuflo();
    try {
      await ruflo.recordFeedback(id, vote);
      console.log(`Recorded "${vote}" for ${id}.`);
    } catch (err) {
      console.error(`Error: ${(err as Error).message}`);
      process.exitCode = 1;
    }
  });

program.parseAsync(process.argv);
