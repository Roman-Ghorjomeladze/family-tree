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
import { BlogService } from './blog.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ReactPostDto } from './dto/react-post.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { User } from '../users/user.entity';

@ApiTags('Blog')
@Controller('blog')
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  // ========================
  // Posts
  // ========================

  @Post('posts')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a blog post' })
  createPost(@CurrentUser() user: User, @Body() dto: CreatePostDto) {
    return this.blogService.createPost(user.id, dto);
  }

  @Get('posts')
  @Public()
  @ApiOperation({ summary: 'List published posts' })
  listPosts(
    @Query() pagination: PaginationDto,
    @Query('language') language?: string,
    @Query('tag') tag?: string,
  ) {
    return this.blogService.listPublishedPosts(
      pagination.page,
      pagination.limit,
      language,
      tag,
    );
  }

  @Get('posts/my')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List current user posts' })
  myPosts(@CurrentUser() user: User, @Query() pagination: PaginationDto) {
    return this.blogService.listUserPosts(user.id, pagination.page, pagination.limit);
  }

  @Get('posts/search')
  @Public()
  @ApiOperation({ summary: 'Search blog posts' })
  searchPosts(
    @Query('q') query: string,
    @Query() pagination: PaginationDto,
  ) {
    return this.blogService.searchPosts(query, pagination.page, pagination.limit);
  }

  @Get('posts/:slug')
  @Public()
  @ApiOperation({ summary: 'Get post by slug' })
  async getPost(@Param('slug') slug: string) {
    const post = await this.blogService.findPostBySlug(slug);
    await this.blogService.incrementViewCount(post.id);
    return post;
  }

  @Patch('posts/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a post' })
  updatePost(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() dto: UpdatePostDto,
  ) {
    return this.blogService.updatePost(id, user.id, user.role, dto);
  }

  @Delete('posts/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a post' })
  deletePost(@Param('id') id: string, @CurrentUser() user: User) {
    return this.blogService.deletePost(id, user.id, user.role);
  }

  // ========================
  // Comments
  // ========================

  @Post('posts/:postId/comments')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add comment to a post' })
  createComment(
    @Param('postId') postId: string,
    @CurrentUser() user: User,
    @Body() dto: CreateCommentDto,
  ) {
    return this.blogService.createComment(postId, user.id, dto);
  }

  @Get('posts/:postId/comments')
  @Public()
  @ApiOperation({ summary: 'List comments on a post' })
  getComments(
    @Param('postId') postId: string,
    @Query() pagination: PaginationDto,
  ) {
    return this.blogService.getComments(postId, pagination.page, pagination.limit);
  }

  @Patch('comments/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Edit a comment' })
  updateComment(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body('content') content: string,
  ) {
    return this.blogService.updateComment(id, user.id, content);
  }

  @Delete('comments/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a comment' })
  deleteComment(@Param('id') id: string, @CurrentUser() user: User) {
    return this.blogService.deleteComment(id, user.id, user.role);
  }

  // ========================
  // Reactions
  // ========================

  @Post('posts/:postId/reactions')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle like/dislike on a post' })
  toggleReaction(
    @Param('postId') postId: string,
    @CurrentUser() user: User,
    @Body() dto: ReactPostDto,
  ) {
    return this.blogService.toggleReaction(postId, user.id, dto.type);
  }

  @Get('posts/:postId/reactions/me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user reaction on a post' })
  getMyReaction(@Param('postId') postId: string, @CurrentUser() user: User) {
    return this.blogService.getUserReaction(postId, user.id);
  }
}
