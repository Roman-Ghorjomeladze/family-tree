import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { UserRole, BlogPostStatus } from '../../common/constants';

@ApiTags('Admin')
@ApiBearerAuth()
@Controller('admin')
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get dashboard stats' })
  getStats() {
    return this.adminService.getDashboardStats();
  }

  // Users
  @Get('users')
  @ApiOperation({ summary: 'List all users' })
  listUsers(@Query() pagination: PaginationDto, @Query('search') search?: string) {
    return this.adminService.listUsers(pagination.page, pagination.limit, search);
  }

  @Get('users/:id')
  @ApiOperation({ summary: 'Get user by ID' })
  getUser(@Param('id') id: string) {
    return this.adminService.getUserById(id);
  }

  @Patch('users/:id/role')
  @ApiOperation({ summary: 'Update user role' })
  updateRole(@Param('id') id: string, @Body('role') role: UserRole) {
    return this.adminService.updateUserRole(id, role);
  }

  @Delete('users/:id')
  @ApiOperation({ summary: 'Delete a user' })
  deleteUser(@Param('id') id: string) {
    return this.adminService.deleteUser(id);
  }

  // Posts moderation
  @Get('posts')
  @ApiOperation({ summary: 'List all posts (admin)' })
  listPosts(
    @Query() pagination: PaginationDto,
    @Query('status') status?: BlogPostStatus,
  ) {
    return this.adminService.listAllPosts(pagination.page, pagination.limit, status);
  }

  @Patch('posts/:id/status')
  @ApiOperation({ summary: 'Moderate a post' })
  moderatePost(
    @Param('id') id: string,
    @Body('status') status: BlogPostStatus,
  ) {
    return this.adminService.moderatePost(id, status);
  }
}
