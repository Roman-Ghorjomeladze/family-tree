import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { PersonProfile } from '../persons/person-profile.entity';
import { PersonEvent } from '../persons/person-event.entity';
import { TreesModule } from '../trees/trees.module';
import { GedcomService } from './gedcom.service';
import { GedcomController } from './gedcom.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([PersonProfile, PersonEvent]),
    MulterModule.register({ storage: memoryStorage() }),
    TreesModule,
  ],
  controllers: [GedcomController],
  providers: [GedcomService],
})
export class GedcomModule {}
