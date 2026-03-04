import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { PersonProfile } from '../persons/person-profile.entity';
import { PersonEvent } from '../persons/person-event.entity';
import { TreesService } from '../trees/trees.service';
import { Gender, RelationType } from '../../common/constants';

interface GedcomIndividual {
  id: string;
  firstName: string;
  lastName: string;
  gender: string;
  birthDate?: string;
  birthPlace?: string;
  deathDate?: string;
  deathPlace?: string;
  occupation?: string;
}

interface GedcomFamily {
  id: string;
  husbandId?: string;
  wifeId?: string;
  childIds: string[];
  marriageDate?: string;
  marriagePlace?: string;
}

@Injectable()
export class GedcomService {
  private readonly logger = new Logger(GedcomService.name);

  constructor(
    @Inject('NEO4J_DRIVER') private readonly neo4jDriver: any,
    @InjectRepository(PersonProfile)
    private readonly personProfileRepository: Repository<PersonProfile>,
    @InjectRepository(PersonEvent)
    private readonly personEventRepository: Repository<PersonEvent>,
    private readonly treesService: TreesService,
  ) {}

  // ========================
  // Import
  // ========================

  async importGedcom(
    userId: string,
    treeName: string,
    fileContent: string,
  ): Promise<{ treeId: string; personCount: number; familyCount: number }> {
    const { individuals, families } = this.parseGedcom(fileContent);

    if (individuals.length === 0) {
      throw new BadRequestException('No individuals found in GEDCOM file');
    }

    // Create tree
    const tree = await this.treesService.create(userId, {
      name: treeName,
      description: `Imported from GEDCOM (${individuals.length} persons)`,
    } as any);

    const gedcomIdToNeo4jId = new Map<string, string>();

    // Create all persons
    const session = this.neo4jDriver.session();
    try {
      for (const indi of individuals) {
        const neo4jId = uuidv4();
        gedcomIdToNeo4jId.set(indi.id, neo4jId);

        const gender = this.mapGender(indi.gender);

        // Create in Neo4j
        await session.run(
          `CREATE (p:Person {
            id: $id, treeId: $treeId,
            firstName: $firstName, lastName: $lastName,
            gender: $gender,
            birthDate: $birthDate, deathDate: $deathDate,
            birthPlace: $birthPlace, deathPlace: $deathPlace,
            positionX: $positionX, positionY: $positionY
          }) RETURN p`,
          {
            id: neo4jId,
            treeId: tree.id,
            firstName: indi.firstName || '',
            lastName: indi.lastName || '',
            gender,
            birthDate: indi.birthDate || '',
            deathDate: indi.deathDate || '',
            birthPlace: indi.birthPlace || '',
            deathPlace: indi.deathPlace || '',
            positionX: 0,
            positionY: 0,
          },
        );

        // Create PostgreSQL profile
        await this.personProfileRepository.save({
          neo4jPersonId: neo4jId,
          treeId: tree.id,
          occupation: indi.occupation,
        });

        // Create birth/death events
        if (indi.birthDate || indi.birthPlace) {
          const profile = await this.personProfileRepository.findOne({
            where: { neo4jPersonId: neo4jId },
          });
          if (profile) {
            await this.personEventRepository.save({
              personProfileId: profile.id,
              eventType: 'birth',
              eventDate: indi.birthDate || undefined,
              eventPlace: indi.birthPlace || undefined,
            });
          }
        }

        if (indi.deathDate || indi.deathPlace) {
          const profile = await this.personProfileRepository.findOne({
            where: { neo4jPersonId: neo4jId },
          });
          if (profile) {
            await this.personEventRepository.save({
              personProfileId: profile.id,
              eventType: 'death',
              eventDate: indi.deathDate || undefined,
              eventPlace: indi.deathPlace || undefined,
            });
          }
        }
      }

      // Create relations from families
      for (const fam of families) {
        const husbandNeo4jId = fam.husbandId
          ? gedcomIdToNeo4jId.get(fam.husbandId)
          : undefined;
        const wifeNeo4jId = fam.wifeId
          ? gedcomIdToNeo4jId.get(fam.wifeId)
          : undefined;

        // Spouse relation
        if (husbandNeo4jId && wifeNeo4jId) {
          await session.run(
            `MATCH (a:Person {id: $aId}), (b:Person {id: $bId})
             CREATE (a)-[:SPOUSE_OF {
               id: $relId, type: 'spouse', subType: 'biological',
               marriageDate: $marriageDate, marriagePlace: $marriagePlace
             }]->(b)`,
            {
              aId: husbandNeo4jId,
              bId: wifeNeo4jId,
              relId: uuidv4(),
              marriageDate: fam.marriageDate || '',
              marriagePlace: fam.marriagePlace || '',
            },
          );
        }

        // Parent-Child relations
        for (const childGedcomId of fam.childIds) {
          const childNeo4jId = gedcomIdToNeo4jId.get(childGedcomId);
          if (!childNeo4jId) continue;

          if (husbandNeo4jId) {
            await session.run(
              `MATCH (p:Person {id: $pId}), (c:Person {id: $cId})
               CREATE (p)-[:PARENT_OF {
                 id: $relId, type: 'parent', subType: 'biological'
               }]->(c)`,
              {
                pId: husbandNeo4jId,
                cId: childNeo4jId,
                relId: uuidv4(),
              },
            );
          }

          if (wifeNeo4jId) {
            await session.run(
              `MATCH (p:Person {id: $pId}), (c:Person {id: $cId})
               CREATE (p)-[:PARENT_OF {
                 id: $relId, type: 'parent', subType: 'biological'
               }]->(c)`,
              {
                pId: wifeNeo4jId,
                cId: childNeo4jId,
                relId: uuidv4(),
              },
            );
          }
        }
      }

      // Update tree person count
      await this.treesService.update(tree.id, userId, {
        personCount: individuals.length,
      } as any);
    } finally {
      await session.close();
    }

    return {
      treeId: tree.id,
      personCount: individuals.length,
      familyCount: families.length,
    };
  }

  // ========================
  // Export
  // ========================

  async exportGedcom(treeId: string): Promise<string> {
    const session = this.neo4jDriver.session();
    try {
      // Get all persons
      const personsResult = await session.run(
        'MATCH (p:Person {treeId: $treeId}) RETURN p',
        { treeId },
      );

      const persons = personsResult.records.map((r: any) => {
        const props = r.get('p').properties;
        return {
          id: props.id,
          firstName: props.firstName || '',
          lastName: props.lastName || '',
          gender: props.gender || 'unknown',
          birthDate: props.birthDate || '',
          deathDate: props.deathDate || '',
          birthPlace: props.birthPlace || '',
          deathPlace: props.deathPlace || '',
        };
      });

      // Get all relations
      const relsResult = await session.run(
        `MATCH (a:Person {treeId: $treeId})-[r]->(b:Person {treeId: $treeId})
         RETURN a.id as fromId, b.id as toId, type(r) as relType, properties(r) as props`,
        { treeId },
      );

      const relations = relsResult.records.map((r: any) => ({
        fromId: r.get('fromId'),
        toId: r.get('toId'),
        type: r.get('relType'),
        props: r.get('props'),
      }));

      return this.buildGedcom(persons, relations);
    } finally {
      await session.close();
    }
  }

  // ========================
  // GEDCOM Parser
  // ========================

  private parseGedcom(content: string): {
    individuals: GedcomIndividual[];
    families: GedcomFamily[];
  } {
    const lines = content.split(/\r?\n/);
    const individuals: GedcomIndividual[] = [];
    const families: GedcomFamily[] = [];

    let currentRecord: any = null;
    let currentType: string | null = null;
    let currentSubTag: string | null = null;

    for (const line of lines) {
      const match = line.match(/^(\d+)\s+(@\S+@\s+)?(\S+)\s*(.*)?$/);
      if (!match) continue;

      const level = parseInt(match[1], 10);
      const xref = match[2]?.trim();
      const tag = match[3];
      const value = match[4]?.trim() || '';

      if (level === 0) {
        // Save previous record
        if (currentRecord && currentType === 'INDI') {
          individuals.push(currentRecord);
        } else if (currentRecord && currentType === 'FAM') {
          families.push(currentRecord);
        }

        currentSubTag = null;

        if (tag === 'INDI' && xref) {
          currentType = 'INDI';
          currentRecord = {
            id: xref.replace(/@/g, ''),
            firstName: '',
            lastName: '',
            gender: 'unknown',
          };
        } else if (tag === 'FAM' && xref) {
          currentType = 'FAM';
          currentRecord = {
            id: xref.replace(/@/g, ''),
            childIds: [],
          };
        } else {
          currentType = null;
          currentRecord = null;
        }
        continue;
      }

      if (!currentRecord) continue;

      if (currentType === 'INDI') {
        if (level === 1) {
          currentSubTag = tag;
          switch (tag) {
            case 'NAME': {
              const nameParts = value.match(/^(.*?)\s*\/(.+?)\//);
              if (nameParts) {
                currentRecord.firstName = nameParts[1].trim();
                currentRecord.lastName = nameParts[2].trim();
              } else {
                currentRecord.firstName = value.replace(/\//g, '').trim();
              }
              break;
            }
            case 'SEX':
              currentRecord.gender =
                value === 'M' ? 'male' : value === 'F' ? 'female' : 'unknown';
              break;
            case 'OCCU':
              currentRecord.occupation = value;
              break;
          }
        } else if (level === 2 && currentSubTag) {
          switch (tag) {
            case 'DATE':
              if (currentSubTag === 'BIRT')
                currentRecord.birthDate = value;
              else if (currentSubTag === 'DEAT')
                currentRecord.deathDate = value;
              break;
            case 'PLAC':
              if (currentSubTag === 'BIRT')
                currentRecord.birthPlace = value;
              else if (currentSubTag === 'DEAT')
                currentRecord.deathPlace = value;
              break;
          }
        }
      }

      if (currentType === 'FAM') {
        if (level === 1) {
          currentSubTag = tag;
          switch (tag) {
            case 'HUSB':
              currentRecord.husbandId = value.replace(/@/g, '');
              break;
            case 'WIFE':
              currentRecord.wifeId = value.replace(/@/g, '');
              break;
            case 'CHIL':
              currentRecord.childIds.push(value.replace(/@/g, ''));
              break;
          }
        } else if (level === 2) {
          if (tag === 'DATE' && currentSubTag === 'MARR') {
            currentRecord.marriageDate = value;
          } else if (tag === 'PLAC' && currentSubTag === 'MARR') {
            currentRecord.marriagePlace = value;
          }
        }
      }
    }

    // Save last record
    if (currentRecord && currentType === 'INDI') {
      individuals.push(currentRecord);
    } else if (currentRecord && currentType === 'FAM') {
      families.push(currentRecord);
    }

    return { individuals, families };
  }

  // ========================
  // GEDCOM Builder
  // ========================

  private buildGedcom(
    persons: any[],
    relations: any[],
  ): string {
    const lines: string[] = [];

    // Header
    lines.push('0 HEAD');
    lines.push('1 SOUR FamilyTree');
    lines.push('2 NAME Family Tree App');
    lines.push('1 GEDC');
    lines.push('2 VERS 5.5.1');
    lines.push('2 FORM LINEAGE-LINKED');
    lines.push('1 CHAR UTF-8');

    // Build family groups from relations
    const spouseRels = relations.filter((r) => r.type === 'SPOUSE_OF');
    const parentRels = relations.filter((r) => r.type === 'PARENT_OF');
    const families: { id: string; husband?: string; wife?: string; children: string[] }[] = [];

    for (const rel of spouseRels) {
      const fromPerson = persons.find((p) => p.id === rel.fromId);
      const toPerson = persons.find((p) => p.id === rel.toId);

      const fam: any = { id: `F${families.length + 1}`, children: [] };

      if (fromPerson?.gender === 'female') {
        fam.wife = rel.fromId;
        fam.husband = rel.toId;
      } else {
        fam.husband = rel.fromId;
        fam.wife = rel.toId;
      }

      // Find children of this couple
      for (const pRel of parentRels) {
        if (pRel.fromId === fam.husband || pRel.fromId === fam.wife) {
          if (!fam.children.includes(pRel.toId)) {
            fam.children.push(pRel.toId);
          }
        }
      }

      families.push(fam);
    }

    // Individuals
    const personIdToIndiId = new Map<string, string>();
    persons.forEach((p, i) => {
      const indiId = `I${i + 1}`;
      personIdToIndiId.set(p.id, indiId);
    });

    for (const person of persons) {
      const indiId = personIdToIndiId.get(person.id)!;
      lines.push(`0 @${indiId}@ INDI`);

      const name = person.lastName
        ? `${person.firstName} /${person.lastName}/`
        : person.firstName;
      lines.push(`1 NAME ${name}`);

      if (person.gender === 'male') lines.push('1 SEX M');
      else if (person.gender === 'female') lines.push('1 SEX F');

      if (person.birthDate || person.birthPlace) {
        lines.push('1 BIRT');
        if (person.birthDate) lines.push(`2 DATE ${person.birthDate}`);
        if (person.birthPlace) lines.push(`2 PLAC ${person.birthPlace}`);
      }

      if (person.deathDate || person.deathPlace) {
        lines.push('1 DEAT');
        if (person.deathDate) lines.push(`2 DATE ${person.deathDate}`);
        if (person.deathPlace) lines.push(`2 PLAC ${person.deathPlace}`);
      }

      // Link to family as spouse
      for (const fam of families) {
        if (fam.husband === person.id || fam.wife === person.id) {
          lines.push(`1 FAMS @${fam.id}@`);
        }
      }

      // Link to family as child
      for (const fam of families) {
        if (fam.children.includes(person.id)) {
          lines.push(`1 FAMC @${fam.id}@`);
        }
      }
    }

    // Families
    for (const fam of families) {
      lines.push(`0 @${fam.id}@ FAM`);
      if (fam.husband) {
        const hId = personIdToIndiId.get(fam.husband);
        if (hId) lines.push(`1 HUSB @${hId}@`);
      }
      if (fam.wife) {
        const wId = personIdToIndiId.get(fam.wife);
        if (wId) lines.push(`1 WIFE @${wId}@`);
      }
      for (const childId of fam.children) {
        const cId = personIdToIndiId.get(childId);
        if (cId) lines.push(`1 CHIL @${cId}@`);
      }
    }

    lines.push('0 TRLR');
    return lines.join('\n');
  }

  private mapGender(gedcomGender: string): string {
    if (gedcomGender === 'male') return Gender.MALE;
    if (gedcomGender === 'female') return Gender.FEMALE;
    return Gender.UNKNOWN;
  }
}
