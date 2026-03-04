import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { BlogPost } from '../blog/blog-post.entity';
import { TreesService } from '../trees/trees.service';
import { UserRole, BlogPostStatus } from '../../common/constants';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(BlogPost)
    private readonly postRepository: Repository<BlogPost>,
    private readonly treesService: TreesService,
  ) {}

  // ========================
  // User Management
  // ========================

  async listUsers(page = 1, limit = 20, search?: string) {
    const qb = this.userRepository.createQueryBuilder('user');

    if (search) {
      qb.where('user.displayName ILIKE :q OR user.email ILIKE :q', {
        q: `%${search}%`,
      });
    }

    qb.orderBy('user.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    const safeItems = items.map(({ passwordHash, ...rest }) => rest);
    return {
      items: safeItems,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getUserById(userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    const { passwordHash, ...rest } = user;
    return rest;
  }

  async updateUserRole(userId: string, role: UserRole) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    user.role = role;
    const saved = await this.userRepository.save(user);
    const { passwordHash, ...rest } = saved;
    return rest;
  }

  async deleteUser(userId: string): Promise<void> {
    const result = await this.userRepository.delete(userId);
    if (result.affected === 0) throw new NotFoundException('User not found');
  }

  // ========================
  // Educational Trees
  // ========================

  async createEducationalTree(adminId: string, data: { name: string; description?: string }) {
    return this.treesService.create(adminId, {
      ...data,
      isEducational: true,
    } as any);
  }

  // ========================
  // Content Moderation
  // ========================

  async listAllPosts(page = 1, limit = 20, status?: BlogPostStatus) {
    const qb = this.postRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.author', 'author');

    if (status) {
      qb.where('post.status = :status', { status });
    }

    qb.orderBy('post.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    return {
      items,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async moderatePost(postId: string, status: BlogPostStatus): Promise<BlogPost> {
    const post = await this.postRepository.findOne({ where: { id: postId } });
    if (!post) throw new NotFoundException('Post not found');
    post.status = status;
    return this.postRepository.save(post);
  }

  // ========================
  // Dashboard Stats
  // ========================

  async getDashboardStats() {
    const [userCount, postCount, publishedPostCount] = await Promise.all([
      this.userRepository.count(),
      this.postRepository.count(),
      this.postRepository.count({
        where: { status: BlogPostStatus.PUBLISHED },
      }),
    ]);

    return {
      userCount,
      postCount,
      publishedPostCount,
    };
  }
}
