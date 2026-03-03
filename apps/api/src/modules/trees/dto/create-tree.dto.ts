import { IsString, IsOptional, IsEnum, IsBoolean, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TreePrivacy } from '../../../common/constants';

export class CreateTreeDto {
  @ApiProperty({ maxLength: 200 })
  @IsString()
  @MaxLength(200)
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: TreePrivacy, default: TreePrivacy.PRIVATE })
  @IsOptional()
  @IsEnum(TreePrivacy)
  privacy?: TreePrivacy;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isEducational?: boolean;
}
