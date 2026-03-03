import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TreeCollaborator } from '../trees/tree-collaborator.entity';
import { ActivityLog } from './activity-log.entity';
import { TreesService } from '../trees/trees.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CollaboratorRole, NotificationType } from '../../common/constants';

@Injectable()
export class CollaborationService {
  constructor(
    @InjectRepository(TreeCollaborator)
    private readonly collaboratorRepository: Repository<TreeCollaborator>,
    @InjectRepository(ActivityLog)
    private readonly activityLogRepository: Repository<ActivityLog>,
    private readonly treesService: TreesService,
    private readonly notificationsService: NotificationsService,
  ) {}

  // ========================
  // Collaborators
  // ========================

  async invite(
    treeId: string,
    ownerId: string,
    userId: string,
    role: CollaboratorRole = CollaboratorRole.VIEWER,
  ): Promise<TreeCollaborator> {
    const tree = await this.treesService.findById(treeId);
    if (tree.ownerId !== ownerId) {
      throw new ForbiddenException('Only the tree owner can invite collaborators');
    }

    if (userId === ownerId) {
      throw new BadRequestException('Cannot invite yourself');
    }

    const existing = await this.collaboratorRepository.findOne({
      where: { treeId, userId },
    });
    if (existing) {
      throw new BadRequestException('User is already a collaborator');
    }

    const collaborator = await this.collaboratorRepository.save({
      treeId,
      userId,
      role,
    });

    await this.notificationsService.create(
      userId,
      NotificationType.COLLABORATION_INVITE,
      `You've been invited to "${tree.name}"`,
      `You've been invited as ${role} to the family tree "${tree.name}"`,
      { treeId, role },
    );

    await this.logActivity(treeId, ownerId, 'invite', 'collaborator', userId, {
      role,
      invitedUserId: userId,
    });

    return collaborator;
  }

  async removeCollaborator(treeId: string, ownerId: string, userId: string): Promise<void> {
    const tree = await this.treesService.findById(treeId);
    if (tree.ownerId !== ownerId) {
      throw new ForbiddenException('Only the tree owner can remove collaborators');
    }

    const result = await this.collaboratorRepository.delete({ treeId, userId });
    if (result.affected === 0) {
      throw new NotFoundException('Collaborator not found');
    }

    await this.logActivity(treeId, ownerId, 'remove', 'collaborator', userId);
  }

  async updateRole(
    treeId: string,
    ownerId: string,
    userId: string,
    role: CollaboratorRole,
  ): Promise<TreeCollaborator> {
    const tree = await this.treesService.findById(treeId);
    if (tree.ownerId !== ownerId) {
      throw new ForbiddenException('Only the tree owner can change roles');
    }

    const collaborator = await this.collaboratorRepository.findOne({
      where: { treeId, userId },
    });
    if (!collaborator) {
      throw new NotFoundException('Collaborator not found');
    }

    collaborator.role = role;
    return this.collaboratorRepository.save(collaborator);
  }

  async getCollaborators(treeId: string): Promise<TreeCollaborator[]> {
    return this.collaboratorRepository.find({
      where: { treeId },
      relations: ['user'],
      order: { invitedAt: 'DESC' },
    });
  }

  // ========================
  // Activity Log
  // ========================

  async logActivity(
    treeId: string,
    userId: string,
    action: string,
    entityType: string,
    entityId?: string,
    details?: Record<string, unknown>,
  ): Promise<ActivityLog> {
    return this.activityLogRepository.save({
      treeId,
      userId,
      action,
      entityType,
      entityId,
      details,
    });
  }

  async getActivityLog(treeId: string, page = 1, limit = 50) {
    const [items, total] = await this.activityLogRepository.findAndCount({
      where: { treeId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return {
      items,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }
}
