import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { WinstonModule } from 'nest-winston';

import { AppModule } from '@app/app.module';
import { TraceLogger } from '@app/common/utils/trace-logger.util';
import { createWinstonConfig } from '@app/config/winston.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: WinstonModule.createLogger(createWinstonConfig()),
  });
  const configService = app.get(ConfigService);

  const basePath = configService.get<string>(
    'API_BASE_PATH',
    '/api/nestjs-skeleton/v1',
  );
  app.setGlobalPrefix(basePath);

  const config = new DocumentBuilder()
    .setTitle('문서 제목')
    .setDescription('문서 설명')
    .setVersion('1.0')
    .addBearerAuth()
    .addBasicAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(`${basePath}/doc`, app, document);

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap().catch((err: Error) => {
  const logger = new TraceLogger('Bootstrap');
  logger.error('Application failed to start', err);
  process.exit(1);
});
