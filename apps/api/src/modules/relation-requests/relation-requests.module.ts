import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RelationRequest } from './relation-request.entity';
import { RelationRequestsService } from './relation-requests.service';
import { RelationRequestsController } from './relation-requests.controller';
import { RelationsModule } from '../relations/relations.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([RelationRequest]),
    RelationsModule,
    NotificationsModule,
  ],
  controllers: [RelationRequestsController],
  providers: [RelationRequestsService],
  exports: [RelationRequestsService],
})
export class RelationRequestsModule {}
