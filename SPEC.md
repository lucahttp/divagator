# Divagator — Sistema de Divague Mental e Ingestión de Conocimiento

## Estado

**Skills de Claude Code instalados en `~/.claude/skills/`**

```
~/.claude/skills/divagator/SKILL.md
~/.claude/skills/context/SKILL.md
```

---

## Visión General

Sistema de dos componentes que simula cómo un humano consume información, divaga, y conecta ideas:

| Componente | Rol | Invocación |
|------------|-----|------------|
| **Divagator** | Agente que divaga por la web en bursts acotados. Estamina = tokens consumidos | `/divagator` |
| **Context** | Pipeline de ingestión: PDFs, webs, YouTube/yt-dlp, links, notas → OKF → mind graph | `/context` |

Ambos usan el mismo modelo Claude que el editor (ANTHROPIC_API_KEY del entorno).

---

## 1. Divagator

### Modelo de Estamina

| Estamina | Comportamiento |
|----------|----------------|
| 100% → 50% | Foco máximo, búsqueda precisa |
| 50% → 20% | Divague moderado, empieza a saltar |
| 20% → 0% | Divague errático, conexiones tangenciales |
| 0% | Fin del burst, síntesis obligatoria |

- Estamina inicial: configurable (default 1000 tokens)
- Costo por paso: ~100 tokens
- Sin recuperación automática entre bursts

### Flujo del Burst

```
1. Iniciar con seed (tema o contexto residual)
2. While (stamina > minStamina AND steps < maxSteps):
   a. LLM analiza resultado, elige concepto tangencial
   b. Genera siguiente query
   c. Buscar (SearXNG)
   d. Decrementar estamina
   e. Si URL repetida → forzar divergencia
3. Sintetizar → insight
4. Guardar embedding en Chroma
```

### Anti-loop

- Historial de URLs visitadas
- Si >3 URLs → forzar tangente aleatorio
- Max steps como backstop hard

### Ejemplos de Invocación

```
/divagator wander about consciousness
/divagator explora la relación entre música y matemáticas
/divagator divaga (usa contexto de conversación reciente)
```

---

## 2. Context

### Ingestores

| Tipo | Tool | Output |
|------|------|--------|
| Web | Fetch + extracción | OKFDocument |
| PDF | pdf-parse | OKFDocument |
| YouTube | yt-dlp → lightning-whisper-mlx | OKFDocument (transcript) |
| Nota | Directo | OKFDocument |

### OKF Schema

```typescript
interface OKFDocument {
  id: string;
  type: 'web' | 'pdf' | 'video' | 'note' | 'link';
  title: string;
  content: string;
  url?: string;
  metadata: { created, source, language?, duration?, authors?, tags };
  concepts: { id, label, importance, mentions }[];
  relations: { from, to, type, weight }[];
}
```

### Mind Graph

- Nodos: conceptos únicos
- Aristas: relaciones entre conceptos
- Persistencia: JSON + Chroma para embeddings

### Ejemplos de Invocación

```
/context ingest https://example.com/article
/context add this PDF: /path/to/paper.pdf
/context remember this YouTube: https://youtube.com/watch?v=...
/context add a note: "La memoria se consolida durante el sueño"
/context query "arquitectura transformer"
/context graph
```

---

## 3. Variables de Entorno

| Variable | Default | Descripción |
|----------|---------|-------------|
| `SEARXNG_URL` | `http://127.0.0.1:8080` | SearXNG |
| `SEARCH_ADAPTER` | `searxng` | `searxng` o `mock` |
| `LIGHTNING_MODEL` | `small` | lightning-whisper-mlx model (`tiny`, `small`, `medium`, `large`) |
| `MLX_WHISPER_MODEL` | `mlx-community/whisper-small-mlx` | mlx-whisper HF repo |
| `YT_OUTPUT` | `/tmp/divagator-yt` | YouTube temp |
| `CHROMA_PATH` | `./context-chroma` | Chroma persistencia |

---

## 4. Estructura del Proyecto

```
/divagator
├── skills/
│   ├── divagator/
│   │   └── SKILL.md           # Skill Claude Code
│   └── context/
│       └── SKILL.md           # Skill Claude Code
├── packages/
│   ├── divagator-mcp/        # (legacy: MCP server)
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── wander.ts
│   │   │   ├── stamina.ts
│   │   │   ├── memory.ts
│   │   │   ├── okf.ts
│   │   │   └── search/
│   │   │       ├── adapter.ts
│   │   │       ├── searxng.ts
│   │   │       └── mock.ts
│   │   └── dist/
│   └── context-skill/
│       ├── src/
│       │   ├── index.ts
│       │   ├── okf.ts
│       │   ├── graph.ts
│       │   ├── vector.ts
│       │   └── ingest/
│       │       ├── web.ts
│       │       ├── pdf.ts
│       │       ├── youtube.ts
│       │       └── note.ts
│       └── dist/
├── SPEC.md
└── README.md
```

---

## 5. Dependencias

```json
{
  "@modelcontextprotocol/sdk": "^0.5.0",
  "chromadb": "^1.8.1",
  "pdf-parse": "^1.1.1",
  "undici": "^6.21.0",
  "execa": "^9.5.0",
  "ky": "^1.7.0"
}
```

---

## 6. Pendientes

- [ ] Extracción de conceptos en context via Claude (análisis de OKFDocuments)
- [ ] Persistencia del mind graph en JSON (`~/.divagator/graph.json`)
- [ ] UI para visualizar el graph
- [ ] Recovery de bursts interrumpidos

## 7. Benchmarks (testeados)

| Librería | Tiempo (video ~7min) | Chars |
|----------|---------------------|-------|
| lightning-whisper-mlx | **52s** | 3,507 |
| mlx-whisper | 234s | 3,775 |

**lightning-whisper-mlx es ~4.5x más rápido en Apple Silicon.**