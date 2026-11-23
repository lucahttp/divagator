export interface OKFDocument {
    id: string;
    type: 'web' | 'pdf' | 'video' | 'note' | 'link';
    title: string;
    content: string;
    url?: string;
    embeddings: number[];
    metadata: {
        created: string;
        source: 'web' | 'pdf' | 'yt' | 'manual';
        language?: string;
        duration?: number;
        authors?: string[];
        tags: string[];
    };
    concepts: Concept[];
    relations: Relation[];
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
export declare function createOKFId(): string;
//# sourceMappingURL=okf.d.ts.map