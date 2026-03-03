import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { TreePrivacy } from '../../common/constants';

@Entity('trees')
export class Tree {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'owner_id' })
  ownerId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  @Column({ length: 200 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'varchar', length: 20, default: TreePrivacy.PRIVATE })
  privacy: TreePrivacy;

  @Column({ name: 'is_educational', default: false })
  isEducational: boolean;

  @Column({ name: 'share_token', unique: true, nullable: true, length: 100 })
  shareToken?: string;

  @Column({ name: 'person_count', default: 0 })
  personCount: number;

  @Column({ name: 'cover_image_url', nullable: true, length: 500 })
  coverImageUrl?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
