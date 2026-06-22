export interface SearchResult {
  url: string;
  title: string;
  snippet: string;
}

export interface SearchAdapter {
  search(query: string): Promise<SearchResult>;
  name(): string;
}
