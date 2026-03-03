import autocannon from "autocannon";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const servers = [
  {
    name: "Express",
    port: 3000,
    command: "npm",
    args: ["run", "start"],
    cwd: "express-benchmark",
  },
  {
    name: "Fastify",
    port: 3001,
    command: "npm",
    args: ["run", "start"],
    cwd: "fastify-benchmark",
  },
  {
    name: "NestJS (Express)",
    port: 3004,
    command: "npm",
    args: ["run", "start"],
    cwd: "nest-benchmark-express",
  },
  {
    name: "NestJS (Fastify)",
    port: 3005,
    command: "npm",
    args: ["run", "start"],
    cwd: "nest-benchmark-fastify",
  },
  {
    name: "Hono",
    port: 3003,
    command: "bun",
    args: ["run", "start"],
    cwd: "hono-benchmark",
  },
  {
    name: "Elysia",
    port: 3002,
    command: "bun",
    args: ["run", "start"],
    cwd: "elysia-benchmark",
  },
];

async function runBenchmark(name: string, port: number) {
  const url = `http://127.0.0.1:${port}/test`;

  console.log(`\n--- Warming up ${name} ---`);
  await autocannon({
    url,
    connections: 10,
    duration: 5,
  });

  console.log(`--- Benchmarking ${name} ---`);
  const result = await autocannon({
    url,
    connections: 1000,
    duration: 10,
  });

  console.log(`\n${name} Results:`);
  console.log(`Requests/sec: ${result.requests.average}`);
  console.log(`Latency (avg): ${result.latency.average} ms`);
  console.log(`Latency (p99): ${result.latency.p99} ms`);
  console.log(`Throughput (avg): ${result.throughput.average} bytes/sec`);
  console.log(`Errors: ${result.errors}`);
  console.log(`Timeouts: ${result.timeouts}`);

  return result;
}

function generateHTMLReport(results: any[]) {
  const labels = JSON.stringify(results.map((r) => r.name));
  const rpsData = JSON.stringify(results.map((r) => r.requests.average));
  const latencyData = JSON.stringify(results.map((r) => r.latency.average));
  const p99Data = JSON.stringify(results.map((r) => r.latency.p99));
  const throughputData = JSON.stringify(
    results.map((r) => r.throughput.average)
  );

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Framework Benchmark Results</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        body { font-family: 'Inter', system-ui, -apple-system, sans-serif; background: #0f172a; color: #f8fafc; padding: 2rem; }
        .container { max-width: 1000px; margin: 0 auto; }
        .card { background: #1e293b; border-radius: 1rem; padding: 2rem; margin-bottom: 2rem; border: 1px solid #334155; }
        h1 { text-align: center; color: #38bdf8; margin-bottom: 3rem; }
        h2 { color: #94a3b8; font-weight: 500; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-top: 2rem; }
        .stat-item { background: #0f172a; padding: 1.5rem; border-radius: 0.5rem; border-left: 4px solid #38bdf8; }
        .stat-label { font-size: 0.875rem; color: #64748b; }
        .stat-value { font-size: 1.5rem; font-weight: 700; margin-top: 0.25rem; }
        canvas { margin-top: 2rem; }
        .explanation { line-height: 1.6; color: #cbd5e1; margin-top: 2rem; font-size: 1.1rem; }
        table { width: 100%; border-collapse: collapse; margin-top: 2rem; }
        th, td { padding: 1rem; text-align: left; border-bottom: 1px solid #334155; }
        th { background: #0f172a; font-weight: 600; color: #94a3b8; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🚀 Web Framework Performance</h1>
        
        <div class="card">
            <h2>Requests Per Second (Higher is Better)</h2>
            <canvas id="rpsChart"></canvas>
        </div>

        <div class="card">
            <h2>Average Latency (Lower is Better)</h2>
            <canvas id="latencyChart"></canvas>
        </div>

        <div class="card">
            <h2>p99 Latency (Lower is Better)</h2>
            <canvas id="p99Chart"></canvas>
        </div>

        <div class="card">
            <h2>Average Throughput bytes/sec (Higher is Better)</h2>
            <canvas id="throughputChart"></canvas>
        </div>

        <div class="card">
            <h2>Detailed Statistics</h2>
            <table>
                <thead>
                    <tr>
                        <th>Framework</th>
                        <th>RPS (avg)</th>
                        <th>Latency (avg ms)</th>
                        <th>Latency (p99 ms)</th>
                        <th>Throughput (avg bytes/sec)</th>
                        <th>Errors</th>
                        <th>Timeouts</th>
                    </tr>
                </thead>
                <tbody>
                    ${results
                      .map(
                        (r) => `
                    <tr>
                        <td>${r.name}</td>
                        <td>${Math.round(r.requests.average)}</td>
                        <td>${r.latency.average.toFixed(2)}</td>
                        <td>${r.latency.p99.toFixed(2)}</td>
                        <td>${Math.round(r.throughput.average)}</td>
                        <td>${r.errors}</td>
                        <td>${r.timeouts}</td>
                    </tr>
                    `
                      )
                      .join("")}
                </tbody>
            </table>
        </div>

        <div class="card">
            <h2>Benchmark Methodology</h2>
            <div class="explanation">
                <p>This benchmark uses <strong>autocannon</strong>, a fast HTTP/1.1 benchmarking tool written in Node.js, similar to tools like Apache Bench (ab) or wrk. It simulates real-world load by firing a high volume of concurrent requests at the server and measuring its performance under pressure.</p>
                <p><strong>Type of Test:</strong> This is primarily a <em>load testing benchmark</em> focused on throughput and response time. It evaluates how many requests per second (RPS) the server can handle while maintaining acceptable latency, using concurrent connections to mimic multiple users accessing the endpoint simultaneously.</p>
                <ul>
                    <li><strong>Warm-up Phase:</strong> 10 concurrent connections for 5 seconds to initialize the server and avoid cold-start biases.</li>
                    <li><strong>Main Benchmark:</strong> 1000 concurrent connections for 10 seconds, measuring average RPS, average latency, and p99 latency (the response time for the slowest 1% of requests).</li>
                    <li><strong>Key Metrics:</strong>
                        <ul>
                            <li>Requests/sec (RPS): Measures server throughput—how many requests it can process in a second.</li>
                            <li>Average Latency: The mean time taken to respond to requests.</li>
                            <li>p99 Latency: Indicates tail-end performance, crucial for understanding worst-case scenarios in production.</li>
                            <li>Throughput (bytes/sec): Measures the average data transfer rate from the server in bytes per second.</li>
                            <li>Errors: The total number of connection errors encountered during the benchmark.</li>
                            <li>Timeouts: The total number of request timeouts during the benchmark.</li>
                        </ul>
                    </li>
                </ul>
                <p><strong>Limitations:</strong> This is a single-endpoint test on localhost, so it doesn't account for network latency, database I/O, or complex routes. Results may vary on different hardware or with optimizations like clustering.</p>
                <p><strong>Suggested Additional Test:</strong> To complement this, consider adding a <em>stress test</em> using a tool like k6 or Locust. This could ramp up connections gradually (e.g., from 1000 to 10000 over 30 seconds) to identify the breaking point where the server starts dropping requests or crashing. You could integrate it by adding another benchmark function that uses spawn to run k6 with a custom script, capturing metrics like max RPS before failure and error rates.</p>
            </div>
        </div>

        <div class="card">
            <h2>Benchmark Explanation</h2>
            <div class="explanation">
                <p>This benchmark compares <strong>Express, Fastify, Hono, Elysia, NestJS (Express), and NestJS (Fastify)</strong> using identical business logic: processing a 100-item mock dataset and returning a subset of 10 items. All frameworks handle the same GET /test endpoint, which filters and serializes JSON data, allowing us to isolate framework overhead from business logic.</p>
                <ul>
                    <li><strong>Elysia (Bun)</strong>: A modern, type-safe web framework built specifically for Bun runtime. It leverages Bun's highly optimized JavaScript core (based on JavaScriptCore engine), native Web APIs, and low-level optimizations for blazing-fast performance. Elysia emphasizes developer experience with strong typing via TypeScript inference and minimal abstractions, making it ideal for high-throughput APIs where runtime efficiency matters.</li>
                    <li><strong>Fastify (Node)</strong>: A high-performance web framework for Node.js focused on speed and low overhead. It features a plugin architecture, schema-based validation, and fast JSON serialization (using fast-json-stringify). Fastify is designed for production-grade applications, offering better performance than traditional frameworks by avoiding unnecessary middleware layers and optimizing the request-response cycle.</li>
                    <li><strong>Hono (Node)</strong>: An ultra-lightweight, multi-runtime web framework (works on Node, Bun, Deno, etc.) that prioritizes minimalism and speed. With no dependencies and a tiny footprint (~14kB minified), Hono uses a trie-based router for efficient path matching and excels in edge computing or serverless environments. It's great for developers seeking simplicity without sacrificing performance in high-concurrency scenarios.</li>
                    <li><strong>NestJS (Fastify) (Node)</strong>: The NestJS framework configured with the Fastify adapter. This combines NestJS's progressive architecture and modularity with Fastify's superior performance and low-overhead JSON serialization, offering a high-performance alternative to the default Express-based setup.</li>
                    <li><strong>NestJS (Express) (Node)</strong>: The default NestJS configuration using the Express adapter. It provides a robust, battle-tested foundation for enterprise applications with a powerful abstraction layer, though it may have slightly more overhead than the Fastify-based alternative.</li>
                    <li><strong>Express (Node)</strong>: The de facto standard web framework for Node.js, known for its flexibility and vast ecosystem. However, it carries legacy overhead from its middleware-heavy design and synchronous patterns, which can become bottlenecks in high-throughput scenarios. While battle-tested and easy to use for rapid prototyping, it's less optimized for raw speed compared to newer alternatives.</li>
                </ul>
                <p>These frameworks were chosen to represent a mix of established (Express) and modern, performance-oriented options. Note that real-world performance depends on use case, optimizations, and runtime configurations—e.g., Elysia benefits from Bun's superior JIT compilation and garbage collection.</p>
            </div>
        </div>
    </div>

    <script>
        const labels = ${labels};
        const rpsData = ${rpsData};
        const latencyData = ${latencyData};
        const p99Data = ${p99Data};
        const throughputData = ${throughputData};

        new Chart(document.getElementById('rpsChart'), {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Requests/sec',
                    data: rpsData,
                    backgroundColor: ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#e02424', '#c2410c'],
                    borderRadius: 8
                }]
            },
            options: {
                scales: { y: { beginAtZero: true, grid: { color: '#334155' } } },
                plugins: { legend: { display: false } }
            }
        });

        new Chart(document.getElementById('latencyChart'), {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Latency (ms)',
                    data: latencyData,
                    backgroundColor: ['#38bdf8', '#2dd4bf', '#fbbf24', '#f87171', '#c27803', '#9a3412'],
                    borderRadius: 8
                }]
            },
            options: {
                scales: { y: { beginAtZero: true, grid: { color: '#334155' } } },
                plugins: { legend: { display: false } }
            }
        });

        new Chart(document.getElementById('p99Chart'), {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'p99 Latency (ms)',
                    data: p99Data,
                    backgroundColor: ['#38bdf8', '#2dd4bf', '#fbbf24', '#f87171', '#c27803', '#9a3412'],
                    borderRadius: 8
                }]
            },
            options: {
                scales: { y: { beginAtZero: true, grid: { color: '#334155' } } },
                plugins: { legend: { display: false } }
            }
        });

        new Chart(document.getElementById('throughputChart'), {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Throughput (bytes/sec)',
                    data: throughputData,
                    backgroundColor: ['#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#057a55', '#7c2d12'],
                    borderRadius: 8
                }]
            },
            options: {
                scales: { y: { beginAtZero: true, grid: { color: '#334155' } } },
                plugins: { legend: { display: false } }
            }
        });
    </script>
</body>
</html>
  `;

  fs.writeFileSync("report.html", html);
  console.log("\n✨ Report generated: report.html");
}

async function main() {
  const allResults = [];
  for (const server of servers) {
    console.log(`\nStarting ${server.name} server...`);
    const child = spawn(server.command, server.args, {
      stdio: "inherit",
      shell: true,
      cwd: server.cwd,
    });

    await new Promise((resolve) => setTimeout(resolve, 5000));

    try {
      const result = await runBenchmark(server.name, server.port);
      allResults.push({ name: server.name, ...result });
    } catch (err) {
      console.error(`Error benchmarking ${server.name}:`, err);
    }

    console.log(`Stopping ${server.name} server...`);
    child.kill();
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }

  generateHTMLReport(allResults);
}

main().catch(console.error);
