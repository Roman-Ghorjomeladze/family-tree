import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class SearchPersonsQueryDto extends PaginationDto {
  @ApiPropertyOptional({ description: 'Search query (matches first/last name)' })
  @IsOptional()
  @IsString()
  q?: string;
}
