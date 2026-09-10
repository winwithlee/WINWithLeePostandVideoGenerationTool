import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import type { Feedback, MemoryRecord, MemoryStore } from '../types.js';

/**
 * File-backed Memory store: every run is appended to a JSON array on disk.
 *
 * This is intentionally the simplest thing that persists across CLI
 * invocations and server restarts with zero extra infrastructure. It
 * implements the same MemoryStore interface a SQLite- or Postgres-backed
 * store would, so swapping it in later (for concurrent multi-instance
 * deployments) doesn't touch the Router, Agents, or callers.
 *
 * Writes are serialized through an in-process queue to avoid two
 * concurrent calls clobbering each other's read-modify-write of the file.
 */
export class JsonFileMemoryStore implements MemoryStore {
  private queue: Promise<unknown> = Promise.resolve();

  constructor(private readonly filePath: string) {}

  private enqueue<T>(fn: () => Promise<T>): Promise<T> {
    const result = this.queue.then(fn, fn);
    this.queue = result.catch(() => undefined);
    return result;
  }

  private async readAll(): Promise<MemoryRecord[]> {
    try {
      const raw = await readFile(this.filePath, 'utf-8');
      return JSON.parse(raw) as MemoryRecord[];
    } catch (err: unknown) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw err;
    }
  }

  private async writeAll(records: MemoryRecord[]): Promise<void> {
    await mkdir(dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(records, null, 2), 'utf-8');
  }

  save(record: MemoryRecord): Promise<void> {
    return this.enqueue(async () => {
      const records = await this.readAll();
      records.push(record);
      await this.writeAll(records);
    });
  }

  list(limit?: number): Promise<MemoryRecord[]> {
    return this.enqueue(async () => {
      const records = await this.readAll();
      const sorted = [...records].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
      return limit ? sorted.slice(0, limit) : sorted;
    });
  }

  get(id: string): Promise<MemoryRecord | undefined> {
    return this.enqueue(async () => {
      const records = await this.readAll();
      return records.find((r) => r.id === id);
    });
  }

  setFeedback(id: string, feedback: Feedback): Promise<MemoryRecord> {
    return this.enqueue(async () => {
      const records = await this.readAll();
      const record = records.find((r) => r.id === id);
      if (!record) throw new Error(`No memory record with id "${id}".`);
      record.feedback = feedback;
      await this.writeAll(records);
      return record;
    });
  }
}

export const newRecordId = (): string => randomUUID();
