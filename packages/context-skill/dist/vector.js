import { ChromaClient } from 'chromadb';
export class VectorStore {
    persistPath;
    collection = null;
    initialized = false;
    constructor(persistPath = './context-chroma') {
        this.persistPath = persistPath;
    }
    async init() {
        if (this.initialized)
            return;
        const chroma = new ChromaClient({ path: this.persistPath });
        this.collection = await chroma.getOrCreateCollection({ name: 'context-docs' });
        this.initialized = true;
    }
    async add(id, content, metadata) {
        await this.init();
        await this.collection.add({
            ids: [id],
            documents: [content],
            metadatas: [metadata],
        });
    }
    async query(text, limit = 5) {
        await this.init();
        const results = await this.collection.query({
            queryTexts: [text],
            nResults: limit,
        });
        const ids = results.ids?.[0] ?? [];
        const docs = results.documents?.[0] ?? [];
        const metas = results.metadatas?.[0] ?? [];
        return ids.map((id, i) => ({
            id,
            content: docs[i] ?? '',
            metadata: metas[i] ?? {},
        }));
    }
}
//# sourceMappingURL=vector.js.map