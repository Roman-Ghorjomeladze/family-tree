import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { TreesService } from './trees.service';
import { CreateTreeDto } from './dto/create-tree.dto';
import { UpdateTreeDto } from './dto/update-tree.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { User } from '../users/user.entity';

@ApiTags('Trees')
@Controller('trees')
export class TreesController {
  constructor(private readonly treesService: TreesService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new tree' })
  create(@CurrentUser() user: User, @Body() dto: CreateTreeDto) {
    return this.treesService.create(user.id, dto);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List trees accessible to current user' })
  findAll(@CurrentUser() user: User) {
    return this.treesService.findAccessible(user.id);
  }

  @Get('public')
  @Public()
  @ApiOperation({ summary: 'List public trees' })
  findPublic(@Query() pagination: PaginationDto) {
    return this.treesService.findPublic(pagination.page, pagination.limit);
  }

  @Get('educational')
  @Public()
  @ApiOperation({ summary: 'List educational trees' })
  findEducational() {
    return this.treesService.findEducational();
  }

  @Get('favorites')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get favorite trees for current user' })
  getFavorites(@CurrentUser() user: User) {
    return this.treesService.getFavorites(user.id);
  }

  @Post('favorites/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add a tree to favorites' })
  addFavorite(@Param('id') id: string, @CurrentUser() user: User) {
    return this.treesService.addFavorite(id, user.id);
  }

  @Delete('favorites/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove a tree from favorites' })
  removeFavorite(@Param('id') id: string, @CurrentUser() user: User) {
    return this.treesService.removeFavorite(id, user.id);
  }

  @Get('shared/:token')
  @Public()
  @ApiOperation({ summary: 'Access a tree via share token' })
  findByShareToken(@Param('token') token: string) {
    return this.treesService.findByShareToken(token);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get a tree by ID' })
  findOne(@Param('id') id: string, @CurrentUser() user?: User) {
    return this.treesService.assertAccess(id, user?.id, user?.role);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a tree' })
  update(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() dto: UpdateTreeDto,
  ) {
    return this.treesService.update(id, user.id, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a tree' })
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.treesService.delete(id, user.id, user.role);
  }

  @Post(':id/share-token')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Generate a share token for a tree' })
  generateShareToken(@Param('id') id: string, @CurrentUser() user: User) {
    return this.treesService.generateShareToken(id, user.id).then((token) => ({ shareToken: token }));
  }

  @Delete(':id/share-token')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke share token' })
  revokeShareToken(@Param('id') id: string, @CurrentUser() user: User) {
    return this.treesService.revokeShareToken(id, user.id);
  }
}
