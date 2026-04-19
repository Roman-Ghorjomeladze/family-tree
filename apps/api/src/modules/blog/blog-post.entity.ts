import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Comment } from './comment.entity';
import { PostReaction } from './post-reaction.entity';
import { BlogPostStatus, Language } from '../../common/constants';

@Entity('blog_posts')
export class BlogPost {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'author_id' })
  authorId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'author_id' })
  author: User;

  @Column({ length: 300 })
  title: string;

  @Column({ unique: true, length: 400 })
  slug: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'text', nullable: true })
  excerpt?: string;

  @Column({ name: 'cover_image_url', length: 500, nullable: true })
  coverImageUrl?: string;

  @Column({ type: 'varchar', length: 20, default: BlogPostStatus.DRAFT })
  status: BlogPostStatus;

  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  publishedAt?: Date;

  @Column({ name: 'view_count', default: 0 })
  viewCount: number;

  @Column({ name: 'like_count', default: 0 })
  likeCount: number;

  @Column({ name: 'dislike_count', default: 0 })
  dislikeCount: number;

  @Column({ name: 'love_count', default: 0 })
  loveCount: number;

  @Column({ name: 'laugh_count', default: 0 })
  laughCount: number;

  @Column({ name: 'insightful_count', default: 0 })
  insightfulCount: number;

  @Column({ name: 'comment_count', default: 0 })
  commentCount: number;

  @Column({ type: 'varchar', length: 5, default: Language.EN })
  language: Language;

  @Column({ type: 'text', array: true, default: '{}' })
  tags: string[];

  @Index()
  @Column({
    name: 'search_vector',
    type: 'tsvector',
    nullable: true,
    select: false,
  })
  searchVector?: string;

  @OneToMany(() => Comment, (comment) => comment.post)
  comments: Comment[];

  @OneToMany(() => PostReaction, (reaction) => reaction.post)
  reactions: PostReaction[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
