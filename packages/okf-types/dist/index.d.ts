export interface OKFDocument {
    id: string;
    type: 'web' | 'pdf' | 'video' | 'note' | 'link';
    title: string;
    content: string;
    url?: string;
    metadata: OKFMetadata;
    concepts: Concept[];
    relations: Relation[];
}
export interface OKFMetadata {
    created: string;
    source: 'web' | 'pdf' | 'yt' | 'manual';
    language?: string;
    duration?: number;
    authors?: string[];
    tags: string[];
}
export interface Concept {
    id: string;
    label: string;
    importance: number;
    mentions: number;
}
export interface Relation {
    from: string;
    to: string;
    type: 'relates' | 'contradicts' | 'extends' | 'unknown';
    weight: number;
}
export interface GraphNode {
    id: string;
    label: string;
    importance: number;
    mentions: number;
    sources: string[];
}
export interface GraphEdge {
    from: string;
    to: string;
    type: Relation['type'];
    weight: number;
    sources: string[];
}
export declare function createOKFId(): string;
export declare function slugify(label: string): string;
//# sourceMappingURL=index.d.ts.map