import { Controller, Get, Post, Patch, Param, Body } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { RelationRequestsService } from './relation-requests.service';
import { SendRelationRequestDto } from './dto/send-request.dto';
import { RespondRequestDto } from './dto/respond-request.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/user.entity';

@ApiTags('Relation Requests')
@ApiBearerAuth()
@Controller('relation-requests')
export class RelationRequestsController {
  constructor(private readonly service: RelationRequestsService) {}

  @Post()
  @ApiOperation({ summary: 'Send a relation request to another user' })
  send(@CurrentUser() user: User, @Body() dto: SendRelationRequestDto) {
    return this.service.send(user.id, dto);
  }

  @Get('sent')
  @ApiOperation({ summary: 'Get sent relation requests' })
  findSent(@CurrentUser() user: User) {
    return this.service.findSent(user.id);
  }

  @Get('received')
  @ApiOperation({ summary: 'Get received relation requests' })
  findReceived(@CurrentUser() user: User) {
    return this.service.findReceived(user.id);
  }

  @Patch(':id/accept')
  @ApiOperation({ summary: 'Accept a relation request' })
  accept(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() dto: RespondRequestDto,
  ) {
    return this.service.accept(id, user.id, dto);
  }

  @Patch(':id/reject')
  @ApiOperation({ summary: 'Reject a relation request' })
  reject(@Param('id') id: string, @CurrentUser() user: User) {
    return this.service.reject(id, user.id);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel a sent relation request' })
  cancel(@Param('id') id: string, @CurrentUser() user: User) {
    return this.service.cancel(id, user.id);
  }
}
