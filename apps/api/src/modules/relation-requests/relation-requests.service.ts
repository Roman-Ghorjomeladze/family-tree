import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RelationRequest } from './relation-request.entity';
import { SendRelationRequestDto } from './dto/send-request.dto';
import { RespondRequestDto } from './dto/respond-request.dto';
import { RelationsService } from '../relations/relations.service';
import { NotificationsService } from '../notifications/notifications.service';
import { RelationRequestStatus, NotificationType } from '../../common/constants';

@Injectable()
export class RelationRequestsService {
  constructor(
    @InjectRepository(RelationRequest)
    private readonly requestRepository: Repository<RelationRequest>,
    private readonly relationsService: RelationsService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async send(senderId: string, dto: SendRelationRequestDto): Promise<RelationRequest> {
    if (senderId === dto.receiverId) {
      throw new BadRequestException('Cannot send a relation request to yourself');
    }

    // Check for existing pending request
    const existing = await this.requestRepository.findOne({
      where: {
        senderId,
        receiverId: dto.receiverId,
        status: RelationRequestStatus.PENDING,
      },
    });
    if (existing) {
      throw new BadRequestException('You already have a pending request to this user');
    }

    const request = await this.requestRepository.save({
      senderId,
      receiverId: dto.receiverId,
      senderPersonId: dto.senderPersonId,
      senderTreeId: dto.senderTreeId,
      relationType: dto.relationType,
      message: dto.message,
    });

    await this.notificationsService.create(
      dto.receiverId,
      NotificationType.RELATION_REQUEST,
      'New relation request',
      dto.message || `You have a new family relation request`,
      { requestId: request.id, senderId },
    );

    return request;
  }

  async accept(requestId: string, userId: string, dto: RespondRequestDto): Promise<RelationRequest> {
    const request = await this.findById(requestId);
    if (request.receiverId !== userId) {
      throw new ForbiddenException('You can only respond to requests sent to you');
    }
    if (request.status !== RelationRequestStatus.PENDING) {
      throw new BadRequestException('This request has already been responded to');
    }

    // Update request
    request.status = RelationRequestStatus.ACCEPTED;
    request.respondedAt = new Date();
    request.receiverPersonId = dto.receiverPersonId;
    request.receiverTreeId = dto.receiverTreeId;
    await this.requestRepository.save(request);

    // Create the cross-tree relation in Neo4j if both person IDs are provided
    if (request.senderPersonId && dto.receiverPersonId && dto.receiverTreeId) {
      await this.relationsService.create(userId, {
        treeId: dto.receiverTreeId,
        sourcePersonId: dto.receiverPersonId,
        targetPersonId: request.senderPersonId,
        type: request.relationType,
      });
    }

    await this.notificationsService.create(
      request.senderId,
      NotificationType.REQUEST_ACCEPTED,
      'Relation request accepted',
      'Your family relation request has been accepted!',
      { requestId: request.id },
    );

    return request;
  }

  async reject(requestId: string, userId: string): Promise<RelationRequest> {
    const request = await this.findById(requestId);
    if (request.receiverId !== userId) {
      throw new ForbiddenException('You can only respond to requests sent to you');
    }
    if (request.status !== RelationRequestStatus.PENDING) {
      throw new BadRequestException('This request has already been responded to');
    }

    request.status = RelationRequestStatus.REJECTED;
    request.respondedAt = new Date();
    await this.requestRepository.save(request);

    await this.notificationsService.create(
      request.senderId,
      NotificationType.REQUEST_REJECTED,
      'Relation request declined',
      'Your family relation request was declined.',
      { requestId: request.id },
    );

    return request;
  }

  async cancel(requestId: string, userId: string): Promise<void> {
    const request = await this.findById(requestId);
    if (request.senderId !== userId) {
      throw new ForbiddenException('You can only cancel your own requests');
    }
    if (request.status !== RelationRequestStatus.PENDING) {
      throw new BadRequestException('Can only cancel pending requests');
    }

    request.status = RelationRequestStatus.CANCELLED;
    request.respondedAt = new Date();
    await this.requestRepository.save(request);
  }

  async findSent(userId: string) {
    return this.requestRepository.find({
      where: { senderId: userId },
      relations: ['receiver'],
      order: { createdAt: 'DESC' },
    });
  }

  async findReceived(userId: string) {
    return this.requestRepository.find({
      where: { receiverId: userId },
      relations: ['sender'],
      order: { createdAt: 'DESC' },
    });
  }

  private async findById(id: string): Promise<RelationRequest> {
    const request = await this.requestRepository.findOne({
      where: { id },
      relations: ['sender', 'receiver'],
    });
    if (!request) throw new NotFoundException('Relation request not found');
    return request;
  }
}
