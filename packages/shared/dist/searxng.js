import { searxngUrl } from './paths.js';
export async function searxngSearch(query) {
    const params = new URLSearchParams({ q: query, format: 'json' });
    const res = await fetch(`${searxngUrl}/search?${params}`);
    if (!res.ok)
        throw new Error(`SearXNG error: ${res.status}`);
    const data = await res.json();
    return (data.results ?? []).map(r => ({
        url: r.url,
        title: r.title,
        snippet: r.content ?? '',
    }));
}
