import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Tree } from '../trees/tree.entity';
import { PersonFact } from './person-fact.entity';
import { PersonEvent } from './person-event.entity';

@Entity('person_profiles')
export class PersonProfile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'neo4j_person_id', unique: true, length: 100 })
  neo4jPersonId: string;

  @Column({ name: 'tree_id' })
  treeId: string;

  @ManyToOne(() => Tree, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tree_id' })
  tree: Tree;

  @Column({ type: 'text', nullable: true })
  biography?: string;

  @Column({ length: 200, nullable: true })
  occupation?: string;

  @Column({ length: 100, nullable: true })
  nationality?: string;

  @Column({ name: 'profile_photo_url', length: 500, nullable: true })
  profilePhotoUrl?: string;

  @Column({ name: 'birth_place_lat', type: 'float', nullable: true })
  birthPlaceLat?: number;

  @Column({ name: 'birth_place_lng', type: 'float', nullable: true })
  birthPlaceLng?: number;

  @Column({ name: 'death_place_lat', type: 'float', nullable: true })
  deathPlaceLat?: number;

  @Column({ name: 'death_place_lng', type: 'float', nullable: true })
  deathPlaceLng?: number;

  @Column({ name: 'custom_fields', type: 'jsonb', nullable: true })
  customFields?: Record<string, unknown>;

  @OneToMany(() => PersonFact, (fact) => fact.personProfile)
  facts: PersonFact[];

  @OneToMany(() => PersonEvent, (event) => event.personProfile)
  events: PersonEvent[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
