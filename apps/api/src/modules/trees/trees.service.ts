import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Tree } from './tree.entity';
import { TreeCollaborator } from './tree-collaborator.entity';
import { TreeFavorite } from './tree-favorite.entity';
import { CreateTreeDto } from './dto/create-tree.dto';
import { UpdateTreeDto } from './dto/update-tree.dto';
import { TreePrivacy, CollaboratorRole, UserRole } from '../../common/constants';

@Injectable()
export class TreesService {
  constructor(
    @InjectRepository(Tree)
    private readonly treesRepository: Repository<Tree>,
    @InjectRepository(TreeCollaborator)
    private readonly collaboratorsRepository: Repository<TreeCollaborator>,
    @InjectRepository(TreeFavorite)
    private readonly favoritesRepository: Repository<TreeFavorite>,
  ) {}

  async create(ownerId: string, dto: CreateTreeDto): Promise<Tree> {
    const tree = this.treesRepository.create({
      ownerId,
      name: dto.name,
      description: dto.description,
      privacy: dto.privacy || TreePrivacy.PRIVATE,
      isEducational: dto.isEducational || false,
    });
    return this.treesRepository.save(tree);
  }

  async findById(id: string): Promise<Tree> {
    const tree = await this.treesRepository.findOne({
      where: { id },
      relations: ['owner'],
    });
    if (!tree) {
      throw new NotFoundException('Tree not found');
    }
    return tree;
  }

  async findByOwner(ownerId: string): Promise<Tree[]> {
    return this.treesRepository.find({
      where: { ownerId },
      order: { updatedAt: 'DESC' },
    });
  }

  async findAccessible(userId: string): Promise<Tree[]> {
    const owned = await this.treesRepository.find({
      where: { ownerId: userId },
      order: { updatedAt: 'DESC' },
    });

    const collaborated = await this.collaboratorsRepository.find({
      where: { userId },
      relations: ['tree', 'tree.owner'],
    });

    const collaboratedTrees = collaborated
      .filter((c) => c.tree)
      .map((c) => c.tree);

    const treeMap = new Map<string, Tree>();
    for (const tree of [...owned, ...collaboratedTrees]) {
      treeMap.set(tree.id, tree);
    }
    return Array.from(treeMap.values());
  }

  async findPublic(page: number = 1, limit: number = 20) {
    const [trees, total] = await this.treesRepository.findAndCount({
      where: { privacy: TreePrivacy.PUBLIC },
      order: { updatedAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
      relations: ['owner'],
    });
    return {
      trees,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findEducational(): Promise<Tree[]> {
    return this.treesRepository.find({
      where: { isEducational: true },
      order: { name: 'ASC' },
      relations: ['owner'],
    });
  }

  async update(id: string, userId: string, dto: UpdateTreeDto): Promise<Tree> {
    const tree = await this.findById(id);
    this.assertCanEdit(tree, userId);
    await this.treesRepository.update(id, dto);
    return this.findById(id);
  }

  async delete(id: string, userId: string, userRole: UserRole): Promise<void> {
    const tree = await this.findById(id);
    if (tree.ownerId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('Only the owner can delete this tree');
    }
    await this.treesRepository.delete(id);
  }

  async generateShareToken(id: string, userId: string): Promise<string> {
    const tree = await this.findById(id);
    this.assertCanEdit(tree, userId);
    const shareToken = uuidv4();
    await this.treesRepository.update(id, { shareToken });
    return shareToken;
  }

  async revokeShareToken(id: string, userId: string): Promise<void> {
    const tree = await this.findById(id);
    this.assertCanEdit(tree, userId);
    await this.treesRepository.update(id, { shareToken: undefined } as any);
  }

  async findByShareToken(token: string): Promise<Tree> {
    const tree = await this.treesRepository.findOne({
      where: { shareToken: token },
      relations: ['owner'],
    });
    if (!tree) {
      throw new NotFoundException('Tree not found');
    }
    return tree;
  }

  async canAccess(treeId: string, userId?: string, userRole?: UserRole): Promise<boolean> {
    const tree = await this.findById(treeId);
    if (tree.privacy === TreePrivacy.PUBLIC || tree.isEducational) return true;
    if (!userId) return false;
    if (tree.ownerId === userId) return true;
    if (userRole === UserRole.ADMIN) return true;
    const collab = await this.collaboratorsRepository.findOne({
      where: { treeId, userId },
    });
    return !!collab;
  }

  async assertAccess(treeId: string, userId?: string, userRole?: UserRole): Promise<Tree> {
    const tree = await this.findById(treeId);
    if (tree.privacy === TreePrivacy.PUBLIC || tree.isEducational) return tree;
    if (!userId) {
      throw new ForbiddenException('You do not have access to this tree');
    }
    if (tree.ownerId === userId) return tree;
    if (userRole === UserRole.ADMIN) return tree;
    const collab = await this.collaboratorsRepository.findOne({
      where: { treeId, userId },
    });
    if (!collab) {
      throw new ForbiddenException('You do not have access to this tree');
    }
    return tree;
  }

  async incrementPersonCount(treeId: string, delta: number = 1): Promise<void> {
    await this.treesRepository.increment({ id: treeId }, 'personCount', delta);
  }

  async decrementPersonCount(treeId: string, delta: number = 1): Promise<void> {
    await this.treesRepository.decrement({ id: treeId }, 'personCount', delta);
  }

  async addFavorite(treeId: string, userId: string): Promise<void> {
    await this.findById(treeId); // verify tree exists
    const existing = await this.favoritesRepository.findOne({
      where: { treeId, userId },
    });
    if (!existing) {
      const favorite = this.favoritesRepository.create({ treeId, userId });
      await this.favoritesRepository.save(favorite);
    }
  }

  async removeFavorite(treeId: string, userId: string): Promise<void> {
    await this.favoritesRepository.delete({ treeId, userId });
  }

  async getFavorites(userId: string): Promise<Tree[]> {
    const favorites = await this.favoritesRepository.find({
      where: { userId },
      relations: ['tree', 'tree.owner'],
      order: { createdAt: 'DESC' },
    });
    return favorites
      .filter((f) => f.tree)
      .map((f) => f.tree);
  }

  private assertCanEdit(tree: Tree, userId: string): void {
    if (tree.ownerId !== userId) {
      throw new ForbiddenException('Only the owner can modify this tree');
    }
  }
}
