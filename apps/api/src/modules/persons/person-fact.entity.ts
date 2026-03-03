import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { PersonProfile } from './person-profile.entity';

@Entity('person_facts')
export class PersonFact {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'person_profile_id' })
  personProfileId: string;

  @ManyToOne(() => PersonProfile, (profile) => profile.facts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'person_profile_id' })
  personProfile: PersonProfile;

  @Column({ length: 200 })
  title: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ name: 'fact_date', type: 'date', nullable: true })
  factDate?: Date;

  @Column({ name: 'sort_order', default: 0 })
  sortOrder: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
