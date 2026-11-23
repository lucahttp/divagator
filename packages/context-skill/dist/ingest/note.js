import { createOKFId } from '@divagator/okf-types';
export function ingestNote(text, title = 'Untitled Note') {
    return {
        id: createOKFId(),
        type: 'note',
        title,
        content: text,
        metadata: {
            created: new Date().toISOString(),
            source: 'manual',
            tags: [],
        },
        concepts: [],
        relations: [],
    };
}
//# sourceMappingURL=note.js.map