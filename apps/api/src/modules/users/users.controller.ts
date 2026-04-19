import { Controller, Get, Patch, Delete, Body, Param, Query, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from './user.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  async getMe(@CurrentUser() user: User) {
    return this.usersService.sanitizeUser(user);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile' })
  async updateMe(@CurrentUser() user: User, @Body() dto: UpdateProfileDto) {
    const updated = await this.usersService.update(user.id, dto);
    return this.usersService.sanitizeUser(updated);
  }

  @Delete('me')
  @ApiOperation({ summary: 'Delete current user account' })
  async deleteMe(@CurrentUser() user: User) {
    await this.usersService.delete(user.id);
    return { message: 'Account deleted successfully' };
  }

  @Get('search')
  @ApiOperation({ summary: 'Search users by name or email' })
  async searchUsers(
    @Query('q') query: string,
    @Query('limit') limit?: string,
    @CurrentUser() user?: User,
  ) {
    const excludeIds = user ? [user.id] : [];
    return this.usersService.searchUsers(query, excludeIds, limit ? parseInt(limit, 10) : 10);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user public profile' })
  async getUser(@Param('id', ParseUUIDPipe) id: string) {
    const user = await this.usersService.findById(id);
    return this.usersService.sanitizeUser(user);
  }
}
