import { Controller, Get } from '@nestjs/common';

interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

const MOCK_POSTS: Post[] = Array.from({ length: 100 }, (_, i) => ({
  userId: Math.floor(i / 10) + 1,
  id: i + 1,
  title: `Post ${i + 1}`,
  body: `Body content for post ${i + 1}`,
}));

@Controller()
export class AppController {
  @Get('test')
  getTest() {
    return MOCK_POSTS.slice(0, 10);
  }

  @Get()
  getHello(): string {
    return 'Hello World!';
  }
}
