import { createStamina, canWander, stepStamina } from './stamina.js';
import { DivagatorMemory } from './memory.js';
export class WanderEngine {
    search;
    memory;
    constructor(search, memory) {
        this.search = search;
        this.memory = memory ?? new DivagatorMemory();
    }
    async init() {
        await this.memory.init();
    }
    async wander(options = {}) {
        let stamina = createStamina({
            initial: 1000,
            costPerStep: 200,
            minToStart: options.minStamina ?? 100,
        });
        const maxSteps = options.maxSteps ?? 5;
        const seed = options.seed ?? 'curiosity and exploration';
        const wanderings = [];
        const visitedUrls = [];
        let currentQuery = seed;
        // Step 1: initial search
        const firstResult = await this.search.search(currentQuery);
        visitedUrls.push(firstResult.url);
        const tangent = await this.llmPickTangent(seed, firstResult.snippet, options);
        wanderings.push({
            step: 1,
            query: currentQuery,
            result: { url: firstResult.url, title: firstResult.title, snippet: firstResult.snippet },
            tangent,
        });
        let step = 2;
        while (step <= maxSteps && canWander(stamina)) {
            stamina = stepStamina(stamina);
            currentQuery = await this.llmGenerateQuery(tangent, wanderings, options);
            const result = await this.search.search(currentQuery);
            if (visitedUrls.includes(result.url)) {
                currentQuery = await this.llmForceDivergence(tangent, options);
                const newResult = await this.search.search(currentQuery);
                visitedUrls.push(newResult.url);
                const t = await this.llmPickTangent(currentQuery, newResult.snippet, options);
                wanderings.push({ step, query: currentQuery, result: { url: newResult.url, title: newResult.title, snippet: newResult.snippet }, tangent: t });
            }
            else {
                visitedUrls.push(result.url);
                const t = await this.llmPickTangent(currentQuery, result.snippet, options);
                wanderings.push({ step, query: currentQuery, result: { url: result.url, title: result.title, snippet: result.snippet }, tangent: t });
            }
            // Save burst state
            await this.memory.saveBurst({
                seed,
                wanderings: [...wanderings],
                visitedUrls: [...visitedUrls],
                staminaRemaining: stamina.current,
                timestamp: Date.now(),
            });
            step++;
        }
        const synthesis = await this.llmSynthesize(wanderings, options);
        await this.memory.storeInsight(seed, synthesis);
        await this.memory.clearBurst();
        return {
            wanderings,
            synthesis,
            staminaSpent: stamina.spent,
            staminaRemaining: stamina.current,
            visitedUrls,
        };
    }
    async llmPickTangent(_context, _snippet, _options) {
        const words = _snippet.split(/\s+/).filter(w => w.length > 4);
        return words[Math.floor(Math.random() * words.length)] ?? 'curiosity';
    }
    async llmGenerateQuery(tangent, history, _options) {
        if (history.length === 0)
            return tangent;
        const last = history[history.length - 1];
        return `How does ${tangent} relate to ${last.tangent}?`;
    }
    async llmForceDivergence(tangent, _options) {
        return `random ${tangent} facts unusual unexpected`;
    }
    async llmSynthesize(wanderings, _options) {
        if (wanderings.length === 0)
            return 'No wanderings to synthesize.';
        const tangents = wanderings.map(w => w.tangent).join(' → ');
        return `The wanderings through [${tangents}] reveal unexpected connections between seemingly unrelated concepts.`;
    }
}
