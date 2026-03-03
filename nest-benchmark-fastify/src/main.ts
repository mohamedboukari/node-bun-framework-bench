import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );
  const port = 3005;
  await app.listen(port, '127.0.0.1');
  console.log(`NestJS Fastify server listening at http://127.0.0.1:${port}`);
}
bootstrap();
