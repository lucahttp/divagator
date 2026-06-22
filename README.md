# Divagator

Sistema de divague mental e ingestión de conocimiento.

## Packages

- `packages/divagator-mcp` — MCP server con herramienta `wander`
- `packages/context-skill` — Pipeline de ingestión OKF (web, PDF, YouTube, notas)

## Setup

```bash
npm install
npm run build
```

## Divagator MCP

```bash
cd packages/divagator-mcp
SEARCH_ADAPTER=mock npm run dev  # Mock search for testing
SEARXNG_URL=http://localhost:8080 npm run dev  # Real SearXNG
```

## Context Skill

```bash
cd packages/context-skill
WHISPER_PATH=/path/to/whisper.cpp WHISPER_MODEL=ggml-base.bin node dist/index.js <url|pdf-path|text>
```

## Variables de Entorno

| Variable | Default | Descripción |
|----------|---------|-------------|
| `SEARXNG_URL` | `http://localhost:8080` | SearXNG instance |
| `SEARCH_ADAPTER` | `searxng` | `mock` or `searxng` |
| `WHISPER_PATH` | `./whisper.cpp` | whisper.cpp binary path |
| `WHISPER_MODEL` | `ggml-base.bin` | whisper model filename |
| `YT_OUTPUT` | `/tmp/divagator-yt` | YouTube download temp dir |

## Conceptos

- **Estamina**: Tokens consumidos = estamina gastada. Cuanto menos estamina, más errático el divague.
- **Bursts**: Divagues acotados en el tiempo (default 5 pasos)
- **OKF**: Open Knowledge Format para estructurar conocimiento ingestado
- **Mind Graph**: Grafos de conceptos + relaciones entre documentos
