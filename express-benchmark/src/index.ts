import express from "express";

interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

const app = express();
const port = 3000;

const MOCK_POSTS: Post[] = Array.from({ length: 100 }, (_, i) => ({
  userId: Math.floor(i / 10) + 1,
  id: i + 1,
  title: `Post ${i + 1}`,
  body: `Body content for post ${i + 1}`,
}));

app.get("/test", async (req, res) => {
  try {
    const data = MOCK_POSTS;
    const filtered = data.slice(0, 10);
    res.json(filtered);
  } catch (error) {
    res.status(500).send("Error processing data");
  }
});

app.listen(port, "127.0.0.1", () => {
  console.log(`Express server listening at http://127.0.0.1:${port}`);
});
