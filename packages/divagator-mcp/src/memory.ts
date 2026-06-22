import { insightsPath, lastBurstPath, readJson, writeJsonAtomic, ensureDir } from '@divagator/shared';
import path from 'path';

export interface Insight {
  query: string;
  synthesis: string;
  timestamp: number;
}

export interface BurstState {
  seed: string;
  wanderings: Array<{
    step: number;
    query: string;
    result: { url: string; title: string; snippet: string };
    tangent: string;
  }>;
  visitedUrls: string[];
  staminaRemaining: number;
  timestamp: number;
}

export class DivagatorMemory {
  private insights: Insight[] = [];

  constructor() {}

  async init(): Promise<void> {
    this.insights = await readJson<Insight[]>(insightsPath, []);
  }

  isVisited(url: string): boolean {
    return false; // Will be tracked per-burst
  }

  markVisited(url: string): void {
    // Tracked per-burst in burst state
  }

  getVisitCount(): number {
    return 0;
  }

  shouldForceDivergence(): boolean {
    return false;
  }

  async storeInsight(query: string, synthesis: string): Promise<void> {
    this.insights.push({ query, synthesis, timestamp: Date.now() });
    await ensureDir(path.dirname(insightsPath));
    await writeJsonAtomic(insightsPath, this.insights);
  }

  async recall(_query: string, limit = 5): Promise<string[]> {
    return this.insights.slice(-limit).map(i => i.synthesis);
  }

  async saveBurst(state: BurstState): Promise<void> {
    await ensureDir(path.dirname(lastBurstPath));
    await writeJsonAtomic(lastBurstPath, state);
  }

  async loadBurst(): Promise<BurstState | null> {
    return readJson<BurstState | null>(lastBurstPath, null);
  }

  async clearBurst(): Promise<void> {
    try {
      const { unlink } = await import('fs/promises');
      await unlink(lastBurstPath);
    } catch { /* ignore */ }
  }
}
