export declare function readJson<T>(filePath: string, fallback: T): Promise<T>;
export declare function writeJsonAtomic(filePath: string, data: unknown): Promise<void>;
export declare function ensureDir(filePath: string): Promise<void>;
//# sourceMappingURL=atomicJson.d.ts.map