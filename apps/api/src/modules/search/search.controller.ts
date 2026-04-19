import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { Public } from '../../common/decorators/public.decorator';
import { SearchQueryDto } from './dto/search-query.dto';

@ApiTags('Search')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Global search across posts and users' })
  globalSearch(@Query() dto: SearchQueryDto) {
    return this.searchService.globalSearch(
      dto.q || '',
      dto.page,
      dto.limit,
    );
  }

  @Get('posts')
  @Public()
  @ApiOperation({ summary: 'Search blog posts' })
  searchPosts(@Query() dto: SearchQueryDto) {
    return this.searchService.searchPosts(
      dto.q || '',
      dto.page,
      dto.limit,
    );
  }

  @Get('users')
  @Public()
  @ApiOperation({ summary: 'Search users' })
  searchUsers(@Query() dto: SearchQueryDto) {
    return this.searchService.searchUsers(
      dto.q || '',
      dto.page,
      dto.limit,
    );
  }

  @Get('tags')
  @Public()
  @ApiOperation({ summary: 'Get popular tags' })
  getPopularTags(@Query('limit') limit?: number) {
    return this.searchService.getPopularTags(limit || 30);
  }
}
