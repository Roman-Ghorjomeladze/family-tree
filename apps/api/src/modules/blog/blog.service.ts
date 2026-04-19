import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BlogPost } from './blog-post.entity';
import { Comment } from './comment.entity';
import { PostReaction } from './post-reaction.entity';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { BlogPostStatus, ReactionType, UserRole } from '../../common/constants';

@Injectable()
export class BlogService {
  constructor(
    @InjectRepository(BlogPost)
    private readonly postRepository: Repository<BlogPost>,
    @InjectRepository(Comment)
    private readonly commentRepository: Repository<Comment>,
    @InjectRepository(PostReaction)
    private readonly reactionRepository: Repository<PostReaction>,
  ) {}

  // ========================
  // Posts
  // ========================

  async createPost(authorId: string, dto: CreatePostDto): Promise<BlogPost> {
    const slug = await this.generateSlug(dto.title);
    const post = this.postRepository.create({
      ...dto,
      authorId,
      slug,
      publishedAt:
        dto.status === BlogPostStatus.PUBLISHED ? new Date() : undefined,
    });
    return this.postRepository.save(post);
  }

  async updatePost(
    postId: string,
    userId: string,
    userRole: string,
    dto: UpdatePostDto,
  ): Promise<BlogPost> {
    const post = await this.findPostById(postId);
    this.assertPostOwnership(post, userId, userRole);

    if (
      dto.status === BlogPostStatus.PUBLISHED &&
      post.status !== BlogPostStatus.PUBLISHED
    ) {
      (dto as any).publishedAt = new Date();
    }
    if (dto.title && dto.title !== post.title) {
      (dto as any).slug = await this.generateSlug(dto.title);
    }

    Object.assign(post, dto);
    return this.postRepository.save(post);
  }

  async deletePost(
    postId: string,
    userId: string,
    userRole: string,
  ): Promise<void> {
    const post = await this.findPostById(postId);
    this.assertPostOwnership(post, userId, userRole);
    await this.postRepository.remove(post);
  }

  async findPostById(id: string): Promise<BlogPost> {
    const post = await this.postRepository.findOne({
      where: { id },
      relations: ['author'],
    });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async findPostBySlug(slug: string): Promise<BlogPost> {
    const post = await this.postRepository.findOne({
      where: { slug },
      relations: ['author'],
    });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async listPublishedPosts(
    page = 1,
    limit = 20,
    language?: string,
    tag?: string,
  ) {
    const qb = this.postRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.author', 'author')
      .where('post.status = :status', { status: BlogPostStatus.PUBLISHED });

    if (language) {
      qb.andWhere('post.language = :language', { language });
    }
    if (tag) {
      qb.andWhere(':tag = ANY(post.tags)', { tag });
    }

    qb.orderBy('post.publishedAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    return {
      items,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async listUserPosts(userId: string, page = 1, limit = 20) {
    const [items, total] = await this.postRepository.findAndCount({
      where: { authorId: userId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return {
      items,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async incrementViewCount(postId: string): Promise<void> {
    await this.postRepository.increment({ id: postId }, 'viewCount', 1);
  }

  // ========================
  // Comments
  // ========================

  async createComment(
    postId: string,
    authorId: string,
    dto: CreateCommentDto,
  ): Promise<Comment> {
    await this.findPostById(postId);

    if (dto.parentId) {
      const parent = await this.commentRepository.findOne({
        where: { id: dto.parentId, postId },
      });
      if (!parent) throw new NotFoundException('Parent comment not found');
    }

    const comment = await this.commentRepository.save({
      postId,
      authorId,
      content: dto.content,
      parentId: dto.parentId,
    });

    await this.postRepository.increment({ id: postId }, 'commentCount', 1);
    return (await this.commentRepository.findOne({
      where: { id: comment.id },
      relations: ['author'],
    }))!;
  }

  async updateComment(
    commentId: string,
    userId: string,
    content: string,
  ): Promise<Comment> {
    const comment = await this.commentRepository.findOne({
      where: { id: commentId },
      relations: ['author'],
    });
    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.authorId !== userId) {
      throw new ForbiddenException('Not your comment');
    }

    comment.content = content;
    comment.isEdited = true;
    return this.commentRepository.save(comment);
  }

  async deleteComment(
    commentId: string,
    userId: string,
    userRole: string,
  ): Promise<void> {
    const comment = await this.commentRepository.findOne({
      where: { id: commentId },
    });
    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.authorId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('Not your comment');
    }

    await this.commentRepository.remove(comment);
    await this.postRepository.decrement(
      { id: comment.postId },
      'commentCount',
      1,
    );
  }

  async getComments(postId: string, page = 1, limit = 50) {
    const [items, total] = await this.commentRepository.findAndCount({
      where: { postId, parentId: undefined as any },
      relations: ['author'],
      order: { createdAt: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    // Load replies for top-level comments
    const commentsWithReplies = await Promise.all(
      items.map(async (comment) => {
        const replies = await this.commentRepository.find({
          where: { parentId: comment.id },
          relations: ['author'],
          order: { createdAt: 'ASC' },
        });
        return { ...comment, replies };
      }),
    );

    return {
      items: commentsWithReplies,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  // ========================
  // Reactions
  // ========================

  async toggleReaction(
    postId: string,
    userId: string,
    type: ReactionType,
  ): Promise<{ action: string; reactionType: ReactionType }> {
    await this.findPostById(postId);

    const existing = await this.reactionRepository.findOne({
      where: { postId, userId },
    });

    if (existing) {
      if (existing.reactionType === type) {
        // Remove reaction
        await this.reactionRepository.remove(existing);
        await this.decrementReactionCount(postId, type);
        return { action: 'removed', reactionType: type };
      }
      // Switch reaction type
      const oldType = existing.reactionType;
      existing.reactionType = type;
      await this.reactionRepository.save(existing);
      await this.decrementReactionCount(postId, oldType);
      await this.incrementReactionCount(postId, type);
      return { action: 'switched', reactionType: type };
    }

    // Create new reaction
    await this.reactionRepository.save({ postId, userId, reactionType: type });
    await this.incrementReactionCount(postId, type);
    return { action: 'added', reactionType: type };
  }

  async getUserReaction(
    postId: string,
    userId: string,
  ): Promise<PostReaction | null> {
    return this.reactionRepository.findOne({ where: { postId, userId } });
  }

  // ========================
  // Full-Text Search
  // ========================

  async searchPosts(query: string, page = 1, limit = 20) {
    const qb = this.postRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.author', 'author')
      .where('post.status = :status', { status: BlogPostStatus.PUBLISHED })
      .andWhere(
        "to_tsvector('english', post.title || ' ' || post.content) @@ plainto_tsquery('english', :query)",
        { query },
      )
      .orderBy(
        "ts_rank(to_tsvector('english', post.title || ' ' || post.content), plainto_tsquery('english', :query))",
        'DESC',
      )
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    return {
      items,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  // ========================
  // Helpers
  // ========================

  private async generateSlug(title: string): Promise<string> {
    const base = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 200);

    let slug = base;
    let counter = 0;
    while (await this.postRepository.findOne({ where: { slug } })) {
      counter++;
      slug = `${base}-${counter}`;
    }
    return slug;
  }

  private assertPostOwnership(
    post: BlogPost,
    userId: string,
    userRole: string,
  ): void {
    if (post.authorId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('Not authorized');
    }
  }

  private reactionCountField(type: ReactionType): string {
    const map: Record<ReactionType, string> = {
      [ReactionType.LIKE]: 'likeCount',
      [ReactionType.DISLIKE]: 'dislikeCount',
      [ReactionType.LOVE]: 'loveCount',
      [ReactionType.LAUGH]: 'laughCount',
      [ReactionType.INSIGHTFUL]: 'insightfulCount',
    };
    return map[type];
  }

  private async incrementReactionCount(
    postId: string,
    type: ReactionType,
  ): Promise<void> {
    await this.postRepository.increment(
      { id: postId },
      this.reactionCountField(type),
      1,
    );
  }

  private async decrementReactionCount(
    postId: string,
    type: ReactionType,
  ): Promise<void> {
    await this.postRepository.decrement(
      { id: postId },
      this.reactionCountField(type),
      1,
    );
  }
}
