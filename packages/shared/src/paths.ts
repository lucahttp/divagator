import os from 'os';
import path from 'path';

export const divagatorDir = path.join(os.homedir(), '.divagator');

export const graphPath = path.join(divagatorDir, 'graph.json');
export const docsPath = path.join(divagatorDir, 'docs.json');
export const insightsPath = path.join(divagatorDir, 'insights.json');
export const lastBurstPath = path.join(divagatorDir, 'last-burst.json');

export const ytOutputDir = '/tmp/divagator-yt';
export const searxngUrl = process.env.SEARXNG_URL ?? 'http://127.0.0.1:8080';
