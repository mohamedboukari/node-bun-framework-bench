# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A benchmarking suite that compares the performance of Node.js/Bun web frameworks using identical business logic (GET /test returning 10 items from a 100-item mock dataset). Results are rendered as an HTML report with Chart.js visualizations.

## Architecture

- **Root**: Orchestrator with `benchmark/run.ts` — sequentially starts each server, runs autocannon load tests (1000 connections, 10s), kills the server, then generates `report.html`
- **`{framework}-benchmark/`**: Each subdirectory is a standalone app with its own `package.json` and `src/index.ts` (or NestJS structure)
- All servers bind to `127.0.0.1` on unique ports (Express:3000, Fastify:3001, Elysia:3002, Hono:3003, NestExpress:3004, NestFastify:3005)

## Framework/Runtime Map

| Directory | Framework | Runtime | Start Command |
|---|---|---|---|
| `express-benchmark` | Express 5 | Node (tsx) | `npm run start` |
| `fastify-benchmark` | Fastify 5 | Node (tsx) | `npm run start` |
| `hono-benchmark` | Hono + @hono/node-server | Node (tsx) | `npm run start` |
| `elysia-benchmark` | Elysia | **Bun** | `bun run start` |
| `nest-benchmark-express` | NestJS + Express adapter | Node (nest cli) | `npm run start` |
| `nest-benchmark-fastify` | NestJS + Fastify adapter | Node (nest cli) | `npm run start` |

## Commands

```bash
# Install root dependencies (autocannon, tsx)
npm install

# Run the full benchmark suite (starts each server sequentially, benchmarks, generates report.html)
npx tsx benchmark/run.ts

# Run individual servers
npm run express      # port 3000
npm run fastify      # port 3001
npm run hono         # port 3003
npm run elysia       # port 3002 (requires bun)

# NestJS projects have their own deps — install separately
cd nest-benchmark-express && npm install
cd nest-benchmark-fastify && npm install

# NestJS-specific commands (from within nest-benchmark-* dirs)
npm run build        # nest build
npm run test         # jest
npm run test:e2e     # jest --config ./test/jest-e2e.json
npm run lint         # eslint
```

## Key Conventions

- Elysia/Hono use **Bun** as their runtime; all others use **Node** via tsx
- Each framework app implements the same `GET /test` endpoint returning `MOCK_POSTS.slice(0, 10)` — keep implementations equivalent when modifying
- The benchmark runner (`benchmark/run.ts`) waits 5s after spawning each server before benchmarking and 3s after killing before the next
- Root `package.json` uses `"type": "module"` (ESM)
