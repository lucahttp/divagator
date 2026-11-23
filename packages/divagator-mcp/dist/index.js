import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, } from '@modelcontextprotocol/sdk/types.js';
import { WanderEngine } from './wander.js';
import { MockSearchAdapter } from './search/mock.js';
import { SearXNGAdapter } from './search/searxng.js';
const SEARXNG_URL = process.env.SEARXNG_URL ?? 'http://localhost:8080';
function createSearchAdapter() {
    if (process.env.SEARCH_ADAPTER === 'mock') {
        return new MockSearchAdapter();
    }
    return new SearXNGAdapter({ baseUrl: SEARXNG_URL });
}
const search = createSearchAdapter();
const wander = new WanderEngine(search);
wander.init().catch(console.error);
const server = new Server({ name: 'divagator-mcp', version: '0.1.0' }, {
    capabilities: {
        tools: {},
    },
});
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: 'wander',
                description: 'Let the agent wander the web in bursts, simulating human mind-wandering with stamina (tokens consumed)',
                inputSchema: {
                    type: 'object',
                    properties: {
                        seed: { type: 'string', description: 'Initial topic to wander from' },
                        maxSteps: { type: 'number', description: 'Max steps per burst', default: 5 },
                        minStamina: { type: 'number', description: 'Min stamina to start', default: 100 },
                    },
                },
            },
        ],
    };
});
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name === 'wander') {
        const args = request.params.arguments;
        const result = await wander.wander({
            seed: args.seed,
            maxSteps: args.maxSteps,
            minStamina: args.minStamina,
        });
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                },
            ],
        };
    }
    throw new Error(`Unknown tool: ${request.params.name}`);
});
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('Divagator MCP server running');
}
main().catch(console.error);
