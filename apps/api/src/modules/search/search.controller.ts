import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { Public } from '../../common/decorators/public.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';

@ApiTags('Search')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Global search across posts and users' })
  globalSearch(@Query('q') query: string, @Query() pagination: PaginationDto) {
    return this.searchService.globalSearch(
      query || '',
      pagination.page,
      pagination.limit,
    );
  }

  @Get('posts')
  @Public()
  @ApiOperation({ summary: 'Search blog posts' })
  searchPosts(@Query('q') query: string, @Query() pagination: PaginationDto) {
    return this.searchService.searchPosts(
      query || '',
      pagination.page,
      pagination.limit,
    );
  }

  @Get('users')
  @Public()
  @ApiOperation({ summary: 'Search users' })
  searchUsers(@Query('q') query: string, @Query() pagination: PaginationDto) {
    return this.searchService.searchUsers(
      query || '',
      pagination.page,
      pagination.limit,
    );
  }

  @Get('tags')
  @Public()
  @ApiOperation({ summary: 'Get popular tags' })
  getPopularTags(@Query('limit') limit?: number) {
    return this.searchService.getPopularTags(limit || 30);
  }
}
