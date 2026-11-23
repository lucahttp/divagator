import { readJson, writeJsonAtomic, ensureDir } from '@divagator/shared';
import { graphPath } from '@divagator/shared';
import path from 'path';
export class MindGraph {
    nodes = new Map();
    edges = new Map();
    addConcept(concept, docId) {
        const existing = this.nodes.get(concept.id);
        if (existing) {
            existing.mentions += concept.mentions;
            existing.importance = Math.max(existing.importance, concept.importance);
            if (!existing.sources.includes(docId))
                existing.sources.push(docId);
        }
        else {
            this.nodes.set(concept.id, {
                ...concept,
                sources: [docId],
            });
        }
    }
    addRelation(relation, docId) {
        const key = `${relation.from}->${relation.to}`;
        const existing = this.edges.get(key);
        if (existing) {
            existing.weight = Math.max(existing.weight, relation.weight);
            if (!existing.sources.includes(docId))
                existing.sources.push(docId);
        }
        else {
            this.edges.set(key, { ...relation, sources: [docId] });
        }
    }
    getNodes() {
        return Array.from(this.nodes.values());
    }
    getEdges() {
        return Array.from(this.edges.values());
    }
    findConcept(label) {
        const lower = label.toLowerCase();
        return Array.from(this.nodes.values()).find(n => n.label.toLowerCase().includes(lower));
    }
    getRelatedConcepts(conceptId) {
        const related = [];
        for (const edge of this.edges.values()) {
            if (edge.from === conceptId) {
                const node = this.nodes.get(edge.to);
                if (node)
                    related.push(node);
            }
            else if (edge.to === conceptId) {
                const node = this.nodes.get(edge.from);
                if (node)
                    related.push(node);
            }
        }
        return related;
    }
    toJSON() {
        return { nodes: this.getNodes(), edges: this.getEdges() };
    }
    static fromJSON(data) {
        const g = new MindGraph();
        for (const node of data.nodes)
            g.nodes.set(node.id, node);
        for (const edge of data.edges)
            g.edges.set(`${edge.from}->${edge.to}`, edge);
        return g;
    }
    async save(filePath = graphPath) {
        await ensureDir(path.dirname(filePath));
        await writeJsonAtomic(filePath, this.toJSON());
    }
    static async load(filePath = graphPath) {
        const data = await readJson(filePath, { nodes: [], edges: [] });
        return MindGraph.fromJSON(data);
    }
}
//# sourceMappingURL=graph.js.map