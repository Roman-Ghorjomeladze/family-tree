import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  ForbiddenException,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { RelationsService } from './relations.service';
import { CreateRelationDto } from './dto/create-relation.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { TreesService } from '../trees/trees.service';
import { User } from '../users/user.entity';

@ApiTags('Relations')
@ApiBearerAuth()
@Controller('relations')
export class RelationsController {
  constructor(
    private readonly relationsService: RelationsService,
    private readonly treesService: TreesService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a relation between two persons' })
  create(@CurrentUser() user: User, @Body() dto: CreateRelationDto) {
    return this.relationsService.create(user.id, dto);
  }

  @Get('tree/:treeId')
  @Public()
  @ApiOperation({ summary: 'Get all relations in a tree' })
  async findByTree(@Param('treeId') treeId: string, @CurrentUser() user?: User) {
    const canAccess = await this.treesService.canAccess(treeId, user?.id, user?.role);
    if (!canAccess) {
      throw new ForbiddenException('You do not have access to this tree');
    }
    return this.relationsService.findByTree(treeId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a relation' })
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.relationsService.delete(id, user.id);
  }
}
