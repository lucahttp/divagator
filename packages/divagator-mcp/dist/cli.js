#!/usr/bin/env node
import { MockSearchAdapter } from './search/mock.js';
import { SearXNGAdapter } from './search/searxng.js';
import { DivagatorMemory } from './memory.js';
const cmd = process.argv[2];
async function main() {
    if (cmd === 'search') {
        const query = process.argv[3];
        if (!query) {
            console.error('Usage: divagator search <query>');
            process.exit(1);
        }
        const adapter = process.env.SEARCH_ADAPTER === 'mock'
            ? new MockSearchAdapter()
            : new SearXNGAdapter();
        const result = await adapter.search(query);
        console.log(JSON.stringify(result, null, 2));
    }
    else if (cmd === 'insights') {
        const subCmd = process.argv[3];
        const memory = new DivagatorMemory();
        await memory.init();
        if (subCmd === 'store') {
            const queryIdx = process.argv.indexOf('--query');
            const textIdx = process.argv.indexOf('--text');
            if (queryIdx === -1 || textIdx === -1) {
                console.error('Usage: divagator insights store --query Q --text "..."');
                process.exit(1);
            }
            const query = process.argv[queryIdx + 1];
            const text = process.argv[textIdx + 1];
            await memory.storeInsight(query, text);
            console.log('Stored insight');
        }
        else if (subCmd === 'recall') {
            const query = process.argv[4] ?? '';
            const results = await memory.recall(query);
            console.log(JSON.stringify(results, null, 2));
        }
        else if (subCmd === 'list') {
            const insights = await memory.recall('', 10);
            insights.forEach((s, i) => console.log(`${i + 1}. ${s.slice(0, 100)}...`));
        }
        else {
            console.error('Usage: divagator insights <store|recall|list> [args]');
            process.exit(1);
        }
    }
    else if (cmd === 'burst') {
        const subCmd = process.argv[3];
        const memory = new DivagatorMemory();
        await memory.init();
        if (subCmd === 'load') {
            const burst = await memory.loadBurst();
            if (burst) {
                console.log(JSON.stringify(burst, null, 2));
            }
            else {
                console.log('No previous burst found');
            }
        }
        else if (subCmd === 'clear') {
            await memory.clearBurst();
            console.log('Burst cleared');
        }
        else {
            console.error('Usage: divagator burst <load|clear>');
            process.exit(1);
        }
    }
    else {
        console.error('Usage: divagator <search|insights|burst> [args]');
        process.exit(1);
    }
}
main().catch(console.error);
