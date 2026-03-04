import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/user.entity';
import { BlogPost } from '../blog/blog-post.entity';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { TreesModule } from '../trees/trees.module';

@Module({
  imports: [TypeOrmModule.forFeature([User, BlogPost]), TreesModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
