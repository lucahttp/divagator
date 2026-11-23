import { MindGraph } from './graph.js';
import { docsPath, ensureDir } from '@divagator/shared';
import { readJson, writeJsonAtomic } from '@divagator/shared';
import path from 'path';
export async function createContextSkill() {
    const graph = await MindGraph.load();
    const docsStore = await loadDocs();
    return {
        ingest: {
            web: (await import('./ingest/web.js')).ingestWeb,
            pdf: (await import('./ingest/pdf.js')).ingestPdf,
            youtube: (await import('./ingest/youtube.js')).ingestYouTube,
            note: (await import('./ingest/note.js')).ingestNote,
        },
        graph,
        async addDocument(doc) {
            // URL dedup
            if (doc.url) {
                const existing = Array.from(docsStore.values()).find(d => d.url === doc.url);
                if (existing) {
                    console.log(`URL ${doc.url} already ingested as "${existing.title}". Skipping.`);
                    return;
                }
            }
            docsStore.set(doc.id, doc);
            for (const concept of doc.concepts) {
                graph.addConcept(concept, doc.id);
            }
            for (const relation of doc.relations) {
                graph.addRelation(relation, doc.id);
            }
            await graph.save();
            await saveDocs(docsStore);
        },
        async query(text, limit = 5) {
            const lower = text.toLowerCase();
            const hits = [];
            for (const doc of docsStore.values()) {
                let score = 0;
                if (doc.title.toLowerCase().includes(lower))
                    score += 10;
                if (doc.content.toLowerCase().includes(lower))
                    score += 1;
                if (doc.metadata.tags.some((t) => t.toLowerCase().includes(lower)))
                    score += 5;
                if (score > 0)
                    hits.push({ doc, score });
            }
            return hits
                .sort((a, b) => b.score - a.score)
                .slice(0, limit)
                .map(h => h.doc);
        },
        getGraph() {
            return graph.toJSON();
        },
    };
}
async function loadDocs() {
    const data = await readJson(docsPath, {});
    return new Map(Object.entries(data));
}
async function saveDocs(docs) {
    const obj = Object.fromEntries(docs);
    await ensureDir(path.dirname(docsPath));
    await writeJsonAtomic(docsPath, obj);
}
// CLI entry point
if (import.meta.url === `file://${process.argv[1]}`) {
    const arg = process.argv[2];
    if (!arg) {
        console.error('Usage: node dist/index.js <url|pdf-path|yt-url|text>');
        process.exit(1);
    }
    createContextSkill().then(async (ctx) => {
        let doc;
        if (arg.startsWith('http')) {
            doc = await ctx.ingest.web(arg);
        }
        else if (arg.endsWith('.pdf')) {
            doc = await ctx.ingest.pdf(arg);
        }
        else if (arg.startsWith('yt:')) {
            doc = await ctx.ingest.youtube(arg.slice(3));
        }
        else {
            doc = ctx.ingest.note(arg);
        }
        await ctx.addDocument(doc);
        console.log(JSON.stringify(doc, null, 2));
    }).catch(console.error);
}
//# sourceMappingURL=index.js.map