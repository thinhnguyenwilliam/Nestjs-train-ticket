// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { NotificationsModule } from './notifications/notifications.module';
import { User } from './users/entities/user.entity';
import { KeycloakConnectModule, ResourceGuard, RoleGuard, AuthGuard } from 'nest-keycloak-connect';
import { APP_GUARD } from '@nestjs/core';

@Module({
  imports: [
    // Load .env globally
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // TypeORM async config từ env
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 3306),
        username: config.get<string>('DB_USERNAME', 'trainticket'),
        password: config.get<string>('DB_PASSWORD', 'trainticket123'),
        database: config.get<string>('DB_DATABASE', 'trainticket_db'),
        entities: [join(__dirname, '**', '*.entity.{ts,js}')],
        migrations: [join(__dirname, 'database', 'migrations', '*.{ts,js}')],
        synchronize: false,
        logging: config.get<string>('NODE_ENV') !== 'production',
        migrationsRun: false,
      }),
    }),

    UsersModule,
    AuthModule,
    NotificationsModule,
    KeycloakConnectModule.register({
      authServerUrl: 'http://localhost:8081',
      realm: 'trainticket-realm',
      clientId: 'trainticket-client',
      secret: 'YOUR_KEYCLOAK_CLIENT_SECRET',
      // Mặc định false nếu không muốn verify offline
    }),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // These are in order, see https://docs.nestjs.com/guards#binding-guards
    // for more information
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ResourceGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RoleGuard,
    },
  ],
})
export class AppModule {}
