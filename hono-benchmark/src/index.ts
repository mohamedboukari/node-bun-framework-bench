import { Hono } from "hono";
import { serve } from "@hono/node-server";

interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

const app = new Hono();
const port = 3003;

const MOCK_POSTS: Post[] = Array.from({ length: 100 }, (_, i) => ({
  userId: Math.floor(i / 10) + 1,
  id: i + 1,
  title: `Post ${i + 1}`,
  body: `Body content for post ${i + 1}`,
}));

app.get("/test", (c) => {
  const data = MOCK_POSTS;
  const filtered = data.slice(0, 10);
  return c.json(filtered);
});

console.log(`Hono server listening at http://127.0.0.1:${port}`);

serve({
  fetch: app.fetch,
  port,
  hostname: "127.0.0.1",
});
