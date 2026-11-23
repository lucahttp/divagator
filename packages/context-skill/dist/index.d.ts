import { OKFDocument } from '@divagator/okf-types';
import { MindGraph } from './graph.js';
export interface ContextSkill {
    ingest: {
        web: (url: string) => Promise<OKFDocument>;
        pdf: (path: string) => Promise<OKFDocument>;
        youtube: (url: string) => Promise<OKFDocument>;
        note: (text: string, title?: string) => OKFDocument;
    };
    graph: MindGraph;
    addDocument: (doc: OKFDocument) => Promise<void>;
    query: (text: string, limit?: number) => Promise<OKFDocument[]>;
    getGraph: () => {
        nodes: ReturnType<MindGraph['getNodes']>;
        edges: ReturnType<MindGraph['getEdges']>;
    };
}
export declare function createContextSkill(): Promise<ContextSkill>;
//# sourceMappingURL=index.d.ts.map