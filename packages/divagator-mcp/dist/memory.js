import { insightsPath, lastBurstPath, readJson, writeJsonAtomic, ensureDir } from '@divagator/shared';
import path from 'path';
export class DivagatorMemory {
    insights = [];
    constructor() { }
    async init() {
        this.insights = await readJson(insightsPath, []);
    }
    isVisited(url) {
        return false; // Will be tracked per-burst
    }
    markVisited(url) {
        // Tracked per-burst in burst state
    }
    getVisitCount() {
        return 0;
    }
    shouldForceDivergence() {
        return false;
    }
    async storeInsight(query, synthesis) {
        this.insights.push({ query, synthesis, timestamp: Date.now() });
        await ensureDir(path.dirname(insightsPath));
        await writeJsonAtomic(insightsPath, this.insights);
    }
    async recall(_query, limit = 5) {
        return this.insights.slice(-limit).map(i => i.synthesis);
    }
    async saveBurst(state) {
        await ensureDir(path.dirname(lastBurstPath));
        await writeJsonAtomic(lastBurstPath, state);
    }
    async loadBurst() {
        return readJson(lastBurstPath, null);
    }
    async clearBurst() {
        try {
            const { unlink } = await import('fs/promises');
            await unlink(lastBurstPath);
        }
        catch { /* ignore */ }
    }
}
