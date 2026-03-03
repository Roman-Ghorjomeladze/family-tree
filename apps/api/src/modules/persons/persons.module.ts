import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PersonProfile } from './person-profile.entity';
import { PersonFact } from './person-fact.entity';
import { PersonEvent } from './person-event.entity';
import { PersonsService } from './persons.service';
import { PersonsController } from './persons.controller';
import { TreesModule } from '../trees/trees.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([PersonProfile, PersonFact, PersonEvent]),
    TreesModule,
  ],
  controllers: [PersonsController],
  providers: [PersonsService],
  exports: [PersonsService],
})
export class PersonsModule {}
