import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { PersonProfile } from './person-profile.entity';

@Entity('person_events')
export class PersonEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'person_profile_id' })
  personProfileId: string;

  @ManyToOne(() => PersonProfile, (profile) => profile.events, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'person_profile_id' })
  personProfile: PersonProfile;

  @Column({ name: 'event_type', length: 50 })
  eventType: string;

  @Column({ name: 'event_date', type: 'date', nullable: true })
  eventDate?: Date;

  @Column({ name: 'event_place', length: 300, nullable: true })
  eventPlace?: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'float', nullable: true })
  latitude?: number;

  @Column({ type: 'float', nullable: true })
  longitude?: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
