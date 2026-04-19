import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tree } from './tree.entity';
import { TreeCollaborator } from './tree-collaborator.entity';
import { TreeFavorite } from './tree-favorite.entity';
import { TreesService } from './trees.service';
import { TreesController } from './trees.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Tree, TreeCollaborator, TreeFavorite])],
  controllers: [TreesController],
  providers: [TreesService],
  exports: [TreesService],
})
export class TreesModule {}
