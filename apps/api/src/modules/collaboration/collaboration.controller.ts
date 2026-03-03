import { Controller, Get, Post, Patch, Delete, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CollaborationService } from './collaboration.service';
import { InviteCollaboratorDto } from './dto/invite-collaborator.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { User } from '../users/user.entity';
import { CollaboratorRole } from '../../common/constants';

@ApiTags('Collaboration')
@ApiBearerAuth()
@Controller('trees/:treeId/collaboration')
export class CollaborationController {
  constructor(private readonly collaborationService: CollaborationService) {}

  @Post('invite')
  @ApiOperation({ summary: 'Invite a collaborator to a tree' })
  invite(
    @Param('treeId') treeId: string,
    @CurrentUser() user: User,
    @Body() dto: InviteCollaboratorDto,
  ) {
    return this.collaborationService.invite(
      treeId,
      user.id,
      dto.userId,
      dto.role || CollaboratorRole.VIEWER,
    );
  }

  @Get('collaborators')
  @ApiOperation({ summary: 'Get collaborators for a tree' })
  getCollaborators(@Param('treeId') treeId: string) {
    return this.collaborationService.getCollaborators(treeId);
  }

  @Patch('collaborators/:userId/role')
  @ApiOperation({ summary: 'Update collaborator role' })
  updateRole(
    @Param('treeId') treeId: string,
    @Param('userId') userId: string,
    @CurrentUser() user: User,
    @Body('role') role: CollaboratorRole,
  ) {
    return this.collaborationService.updateRole(treeId, user.id, userId, role);
  }

  @Delete('collaborators/:userId')
  @ApiOperation({ summary: 'Remove a collaborator' })
  removeCollaborator(
    @Param('treeId') treeId: string,
    @Param('userId') userId: string,
    @CurrentUser() user: User,
  ) {
    return this.collaborationService.removeCollaborator(treeId, user.id, userId);
  }

  @Get('activity')
  @ApiOperation({ summary: 'Get activity log for a tree' })
  getActivity(@Param('treeId') treeId: string, @Query() pagination: PaginationDto) {
    return this.collaborationService.getActivityLog(treeId, pagination.page, pagination.limit);
  }
}
