import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true, // unknown fields (e.g. "roles") -> 400
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Campus Events API')
    .setVersion('1.0')
    .addBearerAuth() // "Authorize" button takes a JWT access token
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swaggerConfig));

  await app.listen(3000);
  console.log('Campus Events API running on http://localhost:3000/api');
  console.log('Swagger docs on http://localhost:3000/docs');
}
bootstrap().catch((error) => {
  console.error('Failed to start Campus Events API:', error);
  process.exit(1);
});
