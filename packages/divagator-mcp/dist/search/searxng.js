import { searxngSearch } from '@divagator/shared';
export class SearXNGAdapter {
    name() {
        return 'searxng';
    }
    async search(query) {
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
