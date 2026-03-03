import { IsString, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class RespondRequestDto {
  @ApiPropertyOptional({ description: 'Person ID in receiver tree to link' })
  @IsOptional()
  @IsString()
  receiverPersonId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  receiverTreeId?: string;
}
