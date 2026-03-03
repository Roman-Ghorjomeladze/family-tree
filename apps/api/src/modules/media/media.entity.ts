import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Tree } from '../trees/tree.entity';

@Entity('media')
export class Media {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'uploader_id' })
  uploaderId: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'uploader_id' })
  uploader: User;

  @Column({ name: 'person_profile_id', nullable: true })
  personProfileId?: string;

  @Column({ name: 'tree_id', nullable: true })
  treeId?: string;

  @ManyToOne(() => Tree, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'tree_id' })
  tree?: Tree;

  @Column({ name: 'file_name', length: 255 })
  fileName: string;

  @Column({ name: 'original_name', length: 500 })
  originalName: string;

  @Column({ name: 'mime_type', length: 100 })
  mimeType: string;

  @Column({ name: 'file_size' })
  fileSize: number;

  @Column({ name: 'storage_path', length: 1000 })
  storagePath: string;

  @Column({ name: 'thumbnail_path', length: 1000, nullable: true })
  thumbnailPath?: string;

  @Column({ nullable: true })
  width?: number;

  @Column({ nullable: true })
  height?: number;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'is_profile_photo', default: false })
  isProfilePhoto: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
