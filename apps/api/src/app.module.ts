import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import configuration from './config/configuration';
import { PostgresModule } from './database/postgres.module';
import { Neo4jModule } from './database/neo4j.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { TreesModule } from './modules/trees/trees.module';
import { PersonsModule } from './modules/persons/persons.module';
import { RelationsModule } from './modules/relations/relations.module';
import { MediaModule } from './modules/media/media.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { RelationRequestsModule } from './modules/relation-requests/relation-requests.module';
import { CollaborationModule } from './modules/collaboration/collaboration.module';
import { BlogModule } from './modules/blog/blog.module';
import { SearchModule } from './modules/search/search.module';
import { AdminModule } from './modules/admin/admin.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { GedcomModule } from './modules/gedcom/gedcom.module';
import { HealthModule } from './modules/health/health.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: ['.env', '../../.env'],
    }),
    PostgresModule,
    Neo4jModule,
    AuthModule,
    UsersModule,
    TreesModule,
    PersonsModule,
    RelationsModule,
    MediaModule,
    NotificationsModule,
    RelationRequestsModule,
    CollaborationModule,
    BlogModule,
    SearchModule,
    AdminModule,
    SubscriptionsModule,
    GedcomModule,
    HealthModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule {}
