import { GraphNode, GraphEdge, Concept, Relation } from '@divagator/okf-types';
import { readJson, writeJsonAtomic, ensureDir } from '@divagator/shared';
import { graphPath } from '@divagator/shared';
import path from 'path';

export interface MindGraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export class MindGraph {
  private nodes: Map<string, GraphNode> = new Map();
  private edges: Map<string, GraphEdge> = new Map();

  addConcept(concept: Concept, docId: string): void {
    const existing = this.nodes.get(concept.id);
    if (existing) {
      existing.mentions += concept.mentions;
      existing.importance = Math.max(existing.importance, concept.importance);
      if (!existing.sources.includes(docId)) existing.sources.push(docId);
    } else {
      this.nodes.set(concept.id, {
        ...concept,
        sources: [docId],
      });
    }
  }

  addRelation(relation: Relation, docId: string): void {
    const key = `${relation.from}->${relation.to}`;
    const existing = this.edges.get(key);
    if (existing) {
      existing.weight = Math.max(existing.weight, relation.weight);
      if (!existing.sources.includes(docId)) existing.sources.push(docId);
    } else {
      this.edges.set(key, { ...relation, sources: [docId] });
    }
  }

  getNodes(): GraphNode[] {
    return Array.from(this.nodes.values());
  }

  getEdges(): GraphEdge[] {
    return Array.from(this.edges.values());
  }

  findConcept(label: string): GraphNode | undefined {
    const lower = label.toLowerCase();
    return Array.from(this.nodes.values()).find(n =>
      n.label.toLowerCase().includes(lower)
    );
  }

  getRelatedConcepts(conceptId: string): GraphNode[] {
    const related: GraphNode[] = [];
    for (const edge of this.edges.values()) {
      if (edge.from === conceptId) {
        const node = this.nodes.get(edge.to);
        if (node) related.push(node);
      } else if (edge.to === conceptId) {
        const node = this.nodes.get(edge.from);
        if (node) related.push(node);
      }
    }
    return related;
  }

  toJSON(): MindGraphData {
    return { nodes: this.getNodes(), edges: this.getEdges() };
  }

  static fromJSON(data: MindGraphData): MindGraph {
    const g = new MindGraph();
    for (const node of data.nodes) g.nodes.set(node.id, node);
    for (const edge of data.edges) g.edges.set(`${edge.from}->${edge.to}`, edge);
    return g;
  }

  async save(filePath: string = graphPath): Promise<void> {
    await ensureDir(path.dirname(filePath));
    await writeJsonAtomic(filePath, this.toJSON());
  }

  static async load(filePath: string = graphPath): Promise<MindGraph> {
    const data = await readJson<MindGraphData>(filePath, { nodes: [], edges: [] });
    return MindGraph.fromJSON(data);
  }
}
