import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { RelationType, RelationRequestStatus } from '../../common/constants';

@Entity('relation_requests')
export class RelationRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'sender_id' })
  senderId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sender_id' })
  sender: User;

  @Column({ name: 'receiver_id' })
  receiverId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'receiver_id' })
  receiver: User;

  @Column({ name: 'sender_person_id', length: 100 })
  senderPersonId: string;

  @Column({ name: 'receiver_person_id', length: 100, nullable: true })
  receiverPersonId?: string;

  @Column({ name: 'sender_tree_id' })
  senderTreeId: string;

  @Column({ name: 'receiver_tree_id', nullable: true })
  receiverTreeId?: string;

  @Column({ name: 'relation_type', type: 'varchar', length: 20 })
  relationType: RelationType;

  @Column({ type: 'text', nullable: true })
  message?: string;

  @Column({ type: 'varchar', length: 20, default: RelationRequestStatus.PENDING })
  status: RelationRequestStatus;

  @Column({ name: 'responded_at', type: 'timestamptz', nullable: true })
  respondedAt?: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
