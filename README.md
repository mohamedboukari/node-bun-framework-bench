# Node/Bun Framework Benchmark

A benchmarking suite that compares the performance of popular Node.js and Bun web frameworks using identical business logic. Each framework serves the same `GET /test` endpoint returning 10 items from a 100-item mock dataset, isolating framework overhead from application code.

## Frameworks Tested

| Framework | Runtime | Port |
|---|---|---|
| [Express 5](https://expressjs.com/) | Node.js | 3000 |
| [Fastify 5](https://fastify.dev/) | Node.js | 3001 |
| [Hono](https://hono.dev/) + @hono/node-server | Node.js | 3003 |
| [Elysia](https://elysiajs.com/) | Bun | 3002 |
| [NestJS](https://nestjs.com/) + Express adapter | Node.js | 3004 |
| [NestJS](https://nestjs.com/) + Fastify adapter | Node.js | 3005 |

## How It Works

The benchmark runner (`benchmark/run.ts`) sequentially:

1. Starts each framework server
2. Runs a **warm-up phase** (10 connections, 5s)
3. Runs the **main benchmark** (1000 concurrent connections, 10s) using [autocannon](https://github.com/mcollina/autocannon)
4. Stops the server and moves to the next framework
5. Generates an HTML report (`report.html`) with Chart.js visualizations

### Metrics Collected

- **Requests/sec (RPS)** — server throughput
- **Average Latency** — mean response time
- **p99 Latency** — worst-case tail latency (slowest 1%)
- **Throughput** — data transfer rate (bytes/sec)
- **Errors & Timeouts**

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Bun](https://bun.sh/) (for Elysia and Hono)

## Quick Start

```bash
# Install root dependencies
npm install

# Install NestJS project dependencies
cd nest-benchmark-express && npm install && cd ..
cd nest-benchmark-fastify && npm install && cd ..

# Run the full benchmark suite
npx tsx benchmark/run.ts
```

The generated `report.html` will contain interactive charts comparing all frameworks.

### Run Individual Servers

```bash
npm run express      # http://127.0.0.1:3000/test
npm run fastify      # http://127.0.0.1:3001/test
npm run hono         # http://127.0.0.1:3003/test
npm run elysia       # http://127.0.0.1:3002/test (requires Bun)
```

## Project Structure

```
├── benchmark/
│   └── run.ts              # Orchestrator: runs all benchmarks & generates report
├── express-benchmark/      # Express 5 app
├── fastify-benchmark/      # Fastify 5 app
├── hono-benchmark/         # Hono app (Node.js)
├── elysia-benchmark/       # Elysia app (Bun)
├── nest-benchmark-express/ # NestJS with Express adapter
├── nest-benchmark-fastify/ # NestJS with Fastify adapter
└── report.html             # Generated benchmark report
```

Each framework directory contains its own `package.json` and `src/index.ts` with identical business logic.

## Limitations

- Single-endpoint test on localhost — does not account for network latency or database I/O
- Results vary across hardware configurations
- No clustering or production optimizations applied
- Bun-based frameworks (Elysia, Hono) benefit from Bun's optimized runtime, which is a deliberate part of the comparison

## License

MIT
