import { searxngUrl } from './paths.js';

export interface SearchResult {
  url: string;
  title: string;
  snippet: string;
}

export async function searxngSearch(query: string): Promise<SearchResult[]> {
  const params = new URLSearchParams({ q: query, format: 'json' });
  const res = await fetch(`${searxngUrl}/search?${params}`);
  if (!res.ok) throw new Error(`SearXNG error: ${res.status}`);

  const data = await res.json() as { results?: Array<{ url: string; title: string; content?: string }> };
  return (data.results ?? []).map(r => ({
    url: r.url,
    title: r.title,
    snippet: r.content ?? '',
  }));
}
