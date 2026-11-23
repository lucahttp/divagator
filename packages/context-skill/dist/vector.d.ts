export declare class VectorStore {
    private persistPath;
    private collection;
    private initialized;
    constructor(persistPath?: string);
    init(): Promise<void>;
    add(id: string, content: string, metadata: Record<string, string | number | boolean>): Promise<void>;
    query(text: string, limit?: number): Promise<{
        id: string;
        content: string;
        metadata: Record<string, unknown>;
    }[]>;
}
//# sourceMappingURL=vector.d.ts.map