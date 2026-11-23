#!/usr/bin/env node
import { createContextSkill } from './index.js';
const cmd = process.argv[2];
async function main() {
    if (cmd === 'ingest') {
        const source = process.argv[3];
        if (!source) {
            console.error('Usage: context-skill ingest <url|pdf-path|yt-url|text>');
            process.exit(1);
        }
        const ctx = await createContextSkill();
        let doc;
        if (source.startsWith('http')) {
            doc = await ctx.ingest.web(source);
        }
        else if (source.endsWith('.pdf')) {
            doc = await ctx.ingest.pdf(source);
        }
        else if (source.startsWith('yt:') || source.includes('youtube.com') || source.includes('youtu.be')) {
            const url = source.startsWith('yt:') ? source.slice(3) : source;
            doc = await ctx.ingest.youtube(url);
        }
        else {
            doc = ctx.ingest.note(source);
        }
        await ctx.addDocument(doc);
        console.log(JSON.stringify(doc, null, 2));
    }
    else if (cmd === 'graph') {
        const ctx = await createContextSkill();
        const graph = ctx.getGraph();
        console.log(JSON.stringify(graph, null, 2));
    }
    else if (cmd === 'query') {
        const text = process.argv[3];
        if (!text) {
            console.error('Usage: context-skill query <text>');
            process.exit(1);
        }
        const limitArg = process.argv.find((a, i) => i > 2 && process.argv[i - 1] === '--limit');
        const limit = limitArg ? parseInt(limitArg, 10) : 5;
        const ctx = await createContextSkill();
        const results = await ctx.query(text, limit);
        console.log(JSON.stringify(results, null, 2));
    }
    else if (cmd === 'stats') {
        const ctx = await createContextSkill();
        const graph = ctx.getGraph();
        console.log(`Graph: ${graph.nodes.length} concepts, ${graph.edges.length} relations`);
    }
    else {
        console.error('Usage: context-skill <ingest|graph|query|stats> [args]');
        process.exit(1);
    }
}
main().catch(console.error);
//# sourceMappingURL=cli.js.map