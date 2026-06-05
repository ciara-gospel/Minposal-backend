import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // 🔴 ACTIVE LE CORS ICI POUR TON FRONTEND NEXT.JS
  app.enableCors({
    origin: 'http://localhost:3000', // L'URL de ton application Next.js
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true, // Nécessaire pour l'authentification JWT/cookies
  });

  // Servir les fichiers audio statiquement
  app.useStaticAssets(join(__dirname, '..', 'uploads/audio'), { prefix: '/audio' });
  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();
