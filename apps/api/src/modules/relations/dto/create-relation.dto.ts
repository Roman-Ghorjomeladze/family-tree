import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RelationType, RelationSubType } from '../../../common/constants';

export class CreateRelationDto {
  @ApiProperty()
  @IsString()
  treeId: string;

  @ApiProperty()
  @IsString()
  sourcePersonId: string;

  @ApiProperty()
  @IsString()
  targetPersonId: string;

  @ApiProperty({ enum: RelationType })
  @IsEnum(RelationType)
  type: RelationType;

  @ApiPropertyOptional({ enum: RelationSubType })
  @IsOptional()
  @IsEnum(RelationSubType)
  subType?: RelationSubType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  marriageDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  marriagePlace?: string;
}
