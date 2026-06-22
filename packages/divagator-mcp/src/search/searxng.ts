import { SearchAdapter, SearchResult } from './adapter.js';
import { searxngSearch } from '@divagator/shared';

export class SearXNGAdapter implements SearchAdapter {
  name(): string {
    return 'searxng';
  }

  async search(query: string): Promise<SearchResult> {
    const results = await searxngSearch(query);
    if (results.length === 0) {
      return { snippet: 'No results', url: '', title: '' };
    }
    const top = results[0];
    return {
      snippet: top.snippet,
      url: top.url,
      title: top.title,
    };
  }
}
