import { OKFDocument, createOKFId } from '@divagator/okf-types';

export function ingestNote(text: string, title = 'Untitled Note'): OKFDocument {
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
