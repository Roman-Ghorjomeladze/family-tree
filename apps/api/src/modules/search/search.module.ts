import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BlogPost } from '../blog/blog-post.entity';
import { User } from '../users/user.entity';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';

@Module({
  imports: [TypeOrmModule.forFeature([BlogPost, User])],
  controllers: [SearchController],
  providers: [SearchService],
})
export class SearchModule {}
