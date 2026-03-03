import Fastify from "fastify";

interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

const fastify = Fastify();
const port = 3001;

const MOCK_POSTS: Post[] = Array.from({ length: 100 }, (_, i) => ({
  userId: Math.floor(i / 10) + 1,
  id: i + 1,
  title: `Post ${i + 1}`,
  body: `Body content for post ${i + 1}`,
}));

fastify.get("/test", async (request, reply) => {
  try {
    const data = MOCK_POSTS;
    const filtered = data.slice(0, 10);
    return filtered;
  } catch (error) {
    reply.status(500).send("Error processing data");
  }
});

fastify.listen({ port, host: "127.0.0.1" }, (err, address) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`Fastify server listening at ${address}`);
});
