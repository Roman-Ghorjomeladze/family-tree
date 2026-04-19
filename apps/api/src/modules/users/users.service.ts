import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async findById(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findByGoogleId(googleId: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { googleId } });
  }

  async create(data: Partial<User>): Promise<User> {
    const user = this.usersRepository.create(data);
    return this.usersRepository.save(user);
  }

  async update(id: string, data: Partial<User>): Promise<User> {
    await this.usersRepository.update(id, data);
    return this.findById(id);
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.usersRepository.update(id, { lastLoginAt: new Date() });
  }

  async delete(id: string): Promise<void> {
    const result = await this.usersRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('User not found');
    }
  }

  async searchUsers(query: string, excludeIds: string[] = [], limit = 10): Promise<Omit<User, 'passwordHash'>[]> {
    if (!query || query.trim().length === 0) {
      return [];
    }

    const qb = this.usersRepository
      .createQueryBuilder('user')
      .where(
        '(LOWER(user.displayName) LIKE :q OR LOWER(user.email) LIKE :q)',
        { q: `%${query.toLowerCase()}%` },
      )
      .take(limit);

    if (excludeIds.length > 0) {
      qb.andWhere('user.id NOT IN (:...excludeIds)', { excludeIds });
    }

    const users = await qb.getMany();
    return users.map((u) => this.sanitizeUser(u));
  }

  sanitizeUser(user: User): Omit<User, 'passwordHash'> {
    const { passwordHash: _, ...sanitized } = user as User & { passwordHash?: string };
    return sanitized;
  }
}
