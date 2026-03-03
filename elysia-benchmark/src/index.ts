import { Elysia } from "elysia";

interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

const port = 3002;

const MOCK_POSTS: Post[] = Array.from({ length: 100 }, (_, i) => ({
  userId: Math.floor(i / 10) + 1,
  id: i + 1,
  title: `Post ${i + 1}`,
  body: `Body content for post ${i + 1}`,
}));

new Elysia()
  .get("/test", async ({ set }) => {
    try {
      const data = MOCK_POSTS;
      const filtered = data.slice(0, 10);
      return filtered;
    } catch (error) {
      set.status = 500;
      return "Error processing data";
    }
  })
  .listen({ port, hostname: "127.0.0.1" }, () => {
    console.log(`Elysia server listening at http://127.0.0.1:${port}`);
  });
