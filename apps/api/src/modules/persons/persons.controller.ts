import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PersonsService } from './persons.service';
import { CreatePersonDto } from './dto/create-person.dto';
import { UpdatePersonDto } from './dto/update-person.dto';
import { UpdatePositionDto } from './dto/update-position.dto';
import { CreateFactDto } from './dto/create-fact.dto';
import { UpdateFactDto } from './dto/update-fact.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/user.entity';

@ApiTags('Persons')
@ApiBearerAuth()
@Controller('persons')
export class PersonsController {
  constructor(private readonly personsService: PersonsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a person in a tree' })
  create(@CurrentUser() user: User, @Body() dto: CreatePersonDto) {
    return this.personsService.create(user.id, dto);
  }

  @Get('tree/:treeId')
  @ApiOperation({ summary: 'Get all persons in a tree' })
  findByTree(@Param('treeId') treeId: string) {
    return this.personsService.findByTree(treeId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a person by ID' })
  findOne(@Param('id') id: string) {
    return this.personsService.findById(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a person' })
  update(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() dto: UpdatePersonDto,
  ) {
    return this.personsService.update(id, user.id, dto);
  }

  @Patch(':id/position')
  @ApiOperation({ summary: 'Update person canvas position' })
  updatePosition(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() dto: UpdatePositionDto,
  ) {
    return this.personsService.updatePosition(id, user.id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a person' })
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.personsService.delete(id, user.id);
  }

  // ========================
  // Facts
  // ========================

  @Post(':id/facts')
  @ApiOperation({ summary: 'Add a fact to a person' })
  createFact(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() dto: CreateFactDto,
  ) {
    return this.personsService.createFact(id, user.id, dto);
  }

  @Get(':id/facts')
  @ApiOperation({ summary: 'Get facts for a person' })
  getFacts(@Param('id') id: string) {
    return this.personsService.getFacts(id);
  }

  @Patch('facts/:factId')
  @ApiOperation({ summary: 'Update a fact' })
  updateFact(
    @Param('factId') factId: string,
    @CurrentUser() user: User,
    @Body() dto: UpdateFactDto,
  ) {
    return this.personsService.updateFact(factId, user.id, dto);
  }

  @Delete('facts/:factId')
  @ApiOperation({ summary: 'Delete a fact' })
  deleteFact(@Param('factId') factId: string, @CurrentUser() user: User) {
    return this.personsService.deleteFact(factId, user.id);
  }
}
