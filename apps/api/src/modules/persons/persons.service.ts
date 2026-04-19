import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Neo4jService } from '../../database/neo4j.service';
import { TreesService } from '../trees/trees.service';
import { PersonProfile } from './person-profile.entity';
import { PersonFact } from './person-fact.entity';
import { PersonEvent } from './person-event.entity';
import { CreatePersonDto } from './dto/create-person.dto';
import { UpdatePersonDto } from './dto/update-person.dto';
import { UpdatePositionDto } from './dto/update-position.dto';
import { CreateFactDto } from './dto/create-fact.dto';
import { UpdateFactDto } from './dto/update-fact.dto';

@Injectable()
export class PersonsService {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly treesService: TreesService,
    @InjectRepository(PersonProfile)
    private readonly profileRepository: Repository<PersonProfile>,
    @InjectRepository(PersonFact)
    private readonly factRepository: Repository<PersonFact>,
    @InjectRepository(PersonEvent)
    private readonly eventRepository: Repository<PersonEvent>,
  ) {}

  // ========================
  // Person CRUD (Neo4j + PostgreSQL)
  // ========================

  async create(userId: string, dto: CreatePersonDto) {
    await this.treesService.assertAccess(dto.treeId, userId);

    const personId = uuidv4();
    const now = new Date().toISOString();

    // Write to Neo4j
    await this.neo4jService.write(
      `CREATE (p:Person {
        id: $id,
        treeId: $treeId,
        firstName: $firstName,
        lastName: $lastName,
        maidenName: $maidenName,
        gender: $gender,
        birthDate: $birthDate,
        deathDate: $deathDate,
        birthPlace: $birthPlace,
        deathPlace: $deathPlace,
        isLiving: $isLiving,
        positionX: $positionX,
        positionY: $positionY,
        createdAt: $createdAt,
        updatedAt: $updatedAt
      }) RETURN p`,
      {
        id: personId,
        treeId: dto.treeId,
        firstName: dto.firstName,
        lastName: dto.lastName || null,
        maidenName: dto.maidenName || null,
        gender: dto.gender || null,
        birthDate: dto.birthDate || null,
        deathDate: dto.deathDate || null,
        birthPlace: dto.birthPlace || null,
        deathPlace: dto.deathPlace || null,
        isLiving: dto.isLiving !== false,
        positionX: dto.positionX || 0,
        positionY: dto.positionY || 0,
        createdAt: now,
        updatedAt: now,
      },
    );

    // Write profile to PostgreSQL
    const profile = await this.profileRepository.save({
      neo4jPersonId: personId,
      treeId: dto.treeId,
      biography: dto.biography || null,
    } as any);

    await this.treesService.incrementPersonCount(dto.treeId);

    return this.getPersonWithProfile(personId);
  }

  async findById(personId: string) {
    return this.getPersonWithProfile(personId);
  }

  async searchByTree(treeId: string, query: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const q = (query || '').toLowerCase();

    const countResults = await this.neo4jService.read<{ count: unknown }>(
      `MATCH (p:Person {treeId: $treeId})
       WHERE toLower(p.firstName) CONTAINS $query
          OR toLower(coalesce(p.lastName, '')) CONTAINS $query
       RETURN count(p) as count`,
      { treeId, query: q },
    );
    const rawCount = countResults[0]?.count;
    const total = typeof (rawCount as any)?.toNumber === 'function' ? (rawCount as any).toNumber() : Number(rawCount || 0);

    const results = await this.neo4jService.read<{ p: Record<string, unknown> }>(
      `MATCH (p:Person {treeId: $treeId})
       WHERE toLower(p.firstName) CONTAINS $query
          OR toLower(coalesce(p.lastName, '')) CONTAINS $query
       RETURN p ORDER BY p.firstName SKIP ${skip} LIMIT ${limit}`,
      { treeId, query: q },
    );

    const persons = results.map((r) => this.mapNeo4jPerson(r.p));

    // Attach profiles
    const profileIds = persons.map((p) => p.id);
    const profiles = profileIds.length > 0
      ? await this.profileRepository.find({ where: { treeId } })
      : [];
    const profileMap = new Map(profiles.map((p) => [p.neo4jPersonId, p]));

    const items = persons.map((person) => ({
      ...person,
      profile: profileMap.get(person.id) || null,
    }));

    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findByTree(treeId: string) {
    const results = await this.neo4jService.read<{ p: Record<string, unknown> }>(
      `MATCH (p:Person {treeId: $treeId}) RETURN p ORDER BY p.createdAt`,
      { treeId },
    );

    const persons = results.map((r) => this.mapNeo4jPerson(r.p));

    // Attach profiles
    const profiles = await this.profileRepository.find({ where: { treeId } });
    const profileMap = new Map(profiles.map((p) => [p.neo4jPersonId, p]));

    return persons.map((person) => ({
      ...person,
      profile: profileMap.get(person.id) || null,
    }));
  }

  async update(personId: string, userId: string, dto: UpdatePersonDto) {
    const existing = await this.getPersonFromNeo4j(personId);
    await this.treesService.assertAccess(existing.treeId, userId);

    const neo4jUpdates: Record<string, unknown> = {};
    if (dto.firstName !== undefined) neo4jUpdates.firstName = dto.firstName;
    if (dto.lastName !== undefined) neo4jUpdates.lastName = dto.lastName;
    if (dto.maidenName !== undefined) neo4jUpdates.maidenName = dto.maidenName;
    if (dto.gender !== undefined) neo4jUpdates.gender = dto.gender;
    if (dto.birthDate !== undefined) neo4jUpdates.birthDate = dto.birthDate;
    if (dto.deathDate !== undefined) neo4jUpdates.deathDate = dto.deathDate;
    if (dto.birthPlace !== undefined) neo4jUpdates.birthPlace = dto.birthPlace;
    if (dto.deathPlace !== undefined) neo4jUpdates.deathPlace = dto.deathPlace;
    if (dto.isLiving !== undefined) neo4jUpdates.isLiving = dto.isLiving;

    if (Object.keys(neo4jUpdates).length > 0) {
      const setClause = Object.keys(neo4jUpdates)
        .map((key) => `p.${key} = $${key}`)
        .join(', ');

      await this.neo4jService.write(
        `MATCH (p:Person {id: $id}) SET ${setClause}, p.updatedAt = $updatedAt RETURN p`,
        { id: personId, ...neo4jUpdates, updatedAt: new Date().toISOString() },
      );
    }

    // Update PostgreSQL profile
    const profile = await this.profileRepository.findOne({
      where: { neo4jPersonId: personId },
    });
    if (profile) {
      const profileUpdates: Partial<PersonProfile> = {};
      if (dto.biography !== undefined) profileUpdates.biography = dto.biography;
      if (dto.occupation !== undefined) profileUpdates.occupation = dto.occupation;
      if (dto.nationality !== undefined) profileUpdates.nationality = dto.nationality;
      if (Object.keys(profileUpdates).length > 0) {
        await this.profileRepository.update(profile.id, profileUpdates as any);
      }
    }

    return this.getPersonWithProfile(personId);
  }

  async updatePosition(personId: string, userId: string, dto: UpdatePositionDto) {
    const existing = await this.getPersonFromNeo4j(personId);
    await this.treesService.assertAccess(existing.treeId, userId);

    await this.neo4jService.write(
      `MATCH (p:Person {id: $id})
       SET p.positionX = $positionX, p.positionY = $positionY, p.updatedAt = $updatedAt
       RETURN p`,
      {
        id: personId,
        positionX: dto.positionX,
        positionY: dto.positionY,
        updatedAt: new Date().toISOString(),
      },
    );

    return { id: personId, positionX: dto.positionX, positionY: dto.positionY };
  }

  async delete(personId: string, userId: string) {
    const existing = await this.getPersonFromNeo4j(personId);
    await this.treesService.assertAccess(existing.treeId, userId);

    // Delete from Neo4j (and all its relationships)
    await this.neo4jService.write(
      `MATCH (p:Person {id: $id}) DETACH DELETE p`,
      { id: personId },
    );

    // Delete profile from PostgreSQL (cascade deletes facts and events)
    await this.profileRepository.delete({ neo4jPersonId: personId });

    await this.treesService.decrementPersonCount(existing.treeId);
  }

  // ========================
  // Facts CRUD
  // ========================

  async createFact(personId: string, userId: string, dto: CreateFactDto) {
    const person = await this.getPersonFromNeo4j(personId);
    await this.treesService.assertAccess(person.treeId, userId);

    const profile = await this.getOrCreateProfile(personId, person.treeId);

    return this.factRepository.save({
      personProfileId: profile.id,
      title: dto.title,
      content: dto.content,
      factDate: dto.factDate ? new Date(dto.factDate) : undefined,
      sortOrder: dto.sortOrder || 0,
    });
  }

  async getFacts(personId: string) {
    const profile = await this.profileRepository.findOne({
      where: { neo4jPersonId: personId },
    });
    if (!profile) return [];
    return this.factRepository.find({
      where: { personProfileId: profile.id },
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
    });
  }

  async updateFact(factId: string, userId: string, dto: UpdateFactDto) {
    const fact = await this.factRepository.findOne({
      where: { id: factId },
      relations: ['personProfile'],
    });
    if (!fact) throw new NotFoundException('Fact not found');
    await this.treesService.assertAccess(fact.personProfile.treeId, userId);

    const updates: Partial<PersonFact> = {};
    if (dto.title !== undefined) updates.title = dto.title;
    if (dto.content !== undefined) updates.content = dto.content;
    if (dto.factDate !== undefined) updates.factDate = new Date(dto.factDate);
    if (dto.sortOrder !== undefined) updates.sortOrder = dto.sortOrder;

    await this.factRepository.update(factId, updates as any);
    return this.factRepository.findOne({ where: { id: factId } });
  }

  async deleteFact(factId: string, userId: string) {
    const fact = await this.factRepository.findOne({
      where: { id: factId },
      relations: ['personProfile'],
    });
    if (!fact) throw new NotFoundException('Fact not found');
    await this.treesService.assertAccess(fact.personProfile.treeId, userId);
    await this.factRepository.delete(factId);
  }

  // ========================
  // Helpers
  // ========================

  private async getPersonFromNeo4j(personId: string): Promise<Record<string, unknown> & { id: string; treeId: string }> {
    const results = await this.neo4jService.read<{ p: Record<string, unknown> }>(
      `MATCH (p:Person {id: $id}) RETURN p`,
      { id: personId },
    );
    if (results.length === 0) {
      throw new NotFoundException('Person not found');
    }
    return this.mapNeo4jPerson(results[0].p);
  }

  private async getPersonWithProfile(personId: string) {
    const person = await this.getPersonFromNeo4j(personId);
    const profile = await this.profileRepository.findOne({
      where: { neo4jPersonId: personId },
      relations: ['facts', 'events'],
    });
    return { ...person, profile: profile || null };
  }

  private async getOrCreateProfile(personId: string, treeId: string): Promise<PersonProfile> {
    let profile = await this.profileRepository.findOne({
      where: { neo4jPersonId: personId },
    });
    if (!profile) {
      profile = await this.profileRepository.save({
        neo4jPersonId: personId,
        treeId,
      });
    }
    return profile;
  }

  private mapNeo4jPerson(node: Record<string, unknown>): any {
    const props = (node as any).properties || node;
    return {
      id: props.id,
      treeId: props.treeId,
      firstName: props.firstName,
      lastName: props.lastName,
      maidenName: props.maidenName,
      gender: props.gender,
      birthDate: props.birthDate,
      deathDate: props.deathDate,
      birthPlace: props.birthPlace,
      deathPlace: props.deathPlace,
      isLiving: props.isLiving,
      positionX: typeof props.positionX?.toNumber === 'function' ? props.positionX.toNumber() : (props.positionX || 0),
      positionY: typeof props.positionY?.toNumber === 'function' ? props.positionY.toNumber() : (props.positionY || 0),
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
    };
  }
}
