import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ENVIRONMENT } from '@app/common/constants/environment.constant';
import { TraceIdMiddleware } from '@app/common/middleware/trace-id.middleware';
import { getDatabaseConfig } from '@app/config/database.config';
import { validationSchema } from '@app/config/validation.config';
import { ExampleModule } from '@app/example/example.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        `.env.${process.env.NODE_ENV || ENVIRONMENT.LOCAL}`,
        '.env',
      ],
      validationSchema,
      expandVariables: true,
    }),
    TypeOrmModule.forRootAsync({
      useFactory: getDatabaseConfig,
      inject: [ConfigService],
    }),
    ExampleModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TraceIdMiddleware).forRoutes('*path');
  }
}
