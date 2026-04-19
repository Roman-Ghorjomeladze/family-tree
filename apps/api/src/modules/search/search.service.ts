import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BlogPost } from '../blog/blog-post.entity';
import { User } from '../users/user.entity';
import { BlogPostStatus } from '../../common/constants';

@Injectable()
export class SearchService {
  constructor(
    @InjectRepository(BlogPost)
    private readonly postRepository: Repository<BlogPost>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async globalSearch(query: string, page = 1, limit = 20) {
    const [posts, users] = await Promise.all([
      this.searchPosts(query, page, limit),
      this.searchUsers(query, page, limit),
    ]);

    return { posts, users };
  }

  async searchPosts(query: string, page = 1, limit = 20) {
    if (!query.trim()) {
      const qb = this.postRepository
        .createQueryBuilder('post')
        .leftJoinAndSelect('post.author', 'author')
        .where('post.status = :status', { status: BlogPostStatus.PUBLISHED })
        .orderBy('post.publishedAt', 'DESC')
        .skip((page - 1) * limit)
        .take(limit);

      const [items, total] = await qb.getManyAndCount();
      return {
        items,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
      };
    }

    const qb = this.postRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.author', 'author')
      .where('post.status = :status', { status: BlogPostStatus.PUBLISHED })
      .andWhere(
        "(post.title ILIKE :pattern OR post.content ILIKE :pattern)",
        { pattern: `%${query}%` },
      )
      .orderBy('post.publishedAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    return {
      items,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async searchUsers(query: string, page = 1, limit = 20) {
    const qb = this.userRepository
      .createQueryBuilder('user')
      .where(
        "user.displayName ILIKE :q OR user.email ILIKE :q",
        { q: `%${query}%` },
      )
      .orderBy('user.displayName', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    // Strip sensitive fields
    const safeItems = items.map(({ passwordHash, ...rest }) => rest);
    return {
      items: safeItems,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getPopularTags(limit = 30): Promise<{ tag: string; count: number }[]> {
    const result = await this.postRepository
      .createQueryBuilder('post')
      .select('unnest(post.tags)', 'tag')
      .addSelect('COUNT(*)', 'count')
      .where('post.status = :status', { status: BlogPostStatus.PUBLISHED })
      .groupBy('tag')
      .orderBy('count', 'DESC')
      .limit(limit)
      .getRawMany();

    return result.map((r) => ({ tag: r.tag, count: parseInt(r.count, 10) }));
  }
}
