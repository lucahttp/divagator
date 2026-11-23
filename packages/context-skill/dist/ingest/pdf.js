import { readFile } from 'fs/promises';
import pdfParse from 'pdf-parse';
import { createOKFId } from '@divagator/okf-types';
export async function ingestPdf(filePath) {
    const buffer = await readFile(filePath);
    const data = await pdfParse(buffer);
    return {
        id: createOKFId(),
        type: 'pdf',
        title: data.info?.Title ?? filePath.split('/').pop() ?? 'Untitled',
        content: data.text,
        metadata: {
            created: new Date().toISOString(),
            source: 'pdf',
            tags: [],
        },
        concepts: [],
        relations: [],
    };
}
//# sourceMappingURL=pdf.js.map