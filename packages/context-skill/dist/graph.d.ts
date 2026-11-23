import { GraphNode, GraphEdge, Concept, Relation } from '@divagator/okf-types';
export interface MindGraphData {
    nodes: GraphNode[];
    edges: GraphEdge[];
}
export declare class MindGraph {
    private nodes;
    private edges;
    addConcept(concept: Concept, docId: string): void;
    addRelation(relation: Relation, docId: string): void;
    getNodes(): GraphNode[];
    getEdges(): GraphEdge[];
    findConcept(label: string): GraphNode | undefined;
    getRelatedConcepts(conceptId: string): GraphNode[];
    toJSON(): MindGraphData;
    static fromJSON(data: MindGraphData): MindGraph;
    save(filePath?: string): Promise<void>;
    static load(filePath?: string): Promise<MindGraph>;
}
//# sourceMappingURL=graph.d.ts.map