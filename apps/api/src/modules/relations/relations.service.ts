import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Neo4jService } from '../../database/neo4j.service';
import { TreesService } from '../trees/trees.service';
import { CreateRelationDto } from './dto/create-relation.dto';
import { RelationType } from '../../common/constants';

@Injectable()
export class RelationsService {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly treesService: TreesService,
  ) {}

  async create(userId: string, dto: CreateRelationDto) {
    await this.treesService.assertAccess(dto.treeId, userId);

    if (dto.sourcePersonId === dto.targetPersonId) {
      throw new BadRequestException('Cannot create a relation to the same person');
    }

    const relationId = uuidv4();
    const relLabel = this.getRelationLabel(dto.type);
    const now = new Date().toISOString();

    const result = await this.neo4jService.write<{ r: Record<string, unknown> }>(
      `MATCH (a:Person {id: $sourceId, treeId: $treeId})
       MATCH (b:Person {id: $targetId, treeId: $treeId})
       CREATE (a)-[r:${relLabel} {
         id: $id,
         treeId: $treeId,
         type: $type,
         subType: $subType,
         marriageDate: $marriageDate,
         marriagePlace: $marriagePlace,
         createdAt: $createdAt
       }]->(b)
       RETURN r, a.id AS sourceId, b.id AS targetId`,
      {
        id: relationId,
        treeId: dto.treeId,
        sourceId: dto.sourcePersonId,
        targetId: dto.targetPersonId,
        type: dto.type,
        subType: dto.subType || null,
        marriageDate: dto.marriageDate || null,
        marriagePlace: dto.marriagePlace || null,
        createdAt: now,
      },
    );

    if (result.length === 0) {
      throw new NotFoundException('One or both persons not found in the tree');
    }

    return {
      id: relationId,
      treeId: dto.treeId,
      sourcePersonId: dto.sourcePersonId,
      targetPersonId: dto.targetPersonId,
      type: dto.type,
      subType: dto.subType || null,
      marriageDate: dto.marriageDate || null,
      marriagePlace: dto.marriagePlace || null,
      createdAt: now,
    };
  }

  async findByTree(treeId: string) {
    const results = await this.neo4jService.read<{
      r: Record<string, unknown>;
      sourceId: string;
      targetId: string;
    }>(
      `MATCH (a:Person {treeId: $treeId})-[r]->(b:Person {treeId: $treeId})
       WHERE type(r) IN ['PARENT_OF', 'SPOUSE_OF', 'SIBLING_OF']
       RETURN r, a.id AS sourceId, b.id AS targetId`,
      { treeId },
    );

    return results.map((row) => this.mapRelation(row.r, row.sourceId, row.targetId));
  }

  async delete(relationId: string, userId: string) {
    // Find the relation first
    const results = await this.neo4jService.read<{
      r: Record<string, unknown>;
      treeId: string;
    }>(
      `MATCH ()-[r {id: $id}]->()
       RETURN r, r.treeId AS treeId`,
      { id: relationId },
    );

    if (results.length === 0) {
      throw new NotFoundException('Relation not found');
    }

    await this.treesService.assertAccess(results[0].treeId as string, userId);

    await this.neo4jService.write(
      `MATCH ()-[r {id: $id}]->() DELETE r`,
      { id: relationId },
    );
  }

  private getRelationLabel(type: RelationType): string {
    switch (type) {
      case RelationType.PARENT:
      case RelationType.CHILD:
        return 'PARENT_OF';
      case RelationType.SPOUSE:
        return 'SPOUSE_OF';
      case RelationType.SIBLING:
        return 'SIBLING_OF';
      default:
        return 'RELATED_TO';
    }
  }

  private mapRelation(
    rel: Record<string, unknown>,
    sourceId: string,
    targetId: string,
  ) {
    const props = (rel as any).properties || rel;
    return {
      id: props.id,
      treeId: props.treeId,
      sourcePersonId: sourceId,
      targetPersonId: targetId,
      type: props.type,
      subType: props.subType,
      marriageDate: props.marriageDate,
      marriagePlace: props.marriagePlace,
      createdAt: props.createdAt,
    };
  }
}
