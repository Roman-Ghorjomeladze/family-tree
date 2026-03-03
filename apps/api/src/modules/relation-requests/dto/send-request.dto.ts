import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RelationType } from '../../../common/constants';

export class SendRelationRequestDto {
  @ApiProperty()
  @IsString()
  receiverId: string;

  @ApiProperty()
  @IsString()
  senderPersonId: string;

  @ApiProperty()
  @IsString()
  senderTreeId: string;

  @ApiProperty({ enum: RelationType })
  @IsEnum(RelationType)
  relationType: RelationType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  message?: string;
}
