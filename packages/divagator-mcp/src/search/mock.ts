import { SearchAdapter, SearchResult } from './adapter.js';

export class MockSearchAdapter implements SearchAdapter {
  name(): string {
    return 'mock';
  }

  private responses: SearchResult[] = [
    {
      url: 'https://example.com/emergent-behavior',
      title: 'Emergent Behavior in Complex Systems',
      snippet: 'The concept of emergent behavior in complex systems.',
    },
    {
      url: 'https://example.com/cellular-automata',
      title: 'Cellular Automata',
      snippet: 'Cellular automata and how simple rules create complex patterns.',
    },
    {
      url: 'https://example.com/game-of-life',
      title: "Conway's Game of Life",
      snippet: "Conway's Game of Life and its implications for artificial life.",
    },
  ];

  private callCount = 0;

  async search(query: string): Promise<SearchResult> {
    await new Promise(r => setTimeout(r, 50));
    const result = this.responses[this.callCount % this.responses.length];
    this.callCount++;
    return { ...result, snippet: result.snippet };
  }
}
