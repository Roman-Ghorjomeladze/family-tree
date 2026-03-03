import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { MediaService } from './media.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/user.entity';

@ApiTags('Media')
@ApiBearerAuth()
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload a file' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        treeId: { type: 'string' },
        personProfileId: { type: 'string' },
        isProfilePhoto: { type: 'boolean' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  upload(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB
          new FileTypeValidator({ fileType: /image\/(jpeg|png|gif|webp)|application\/pdf/ }),
        ],
      }),
    )
    file: Express.Multer.File,
    @CurrentUser() user: User,
    @Query('treeId') treeId?: string,
    @Query('personProfileId') personProfileId?: string,
    @Query('isProfilePhoto') isProfilePhoto?: string,
  ) {
    return this.mediaService.upload(
      {
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        buffer: file.buffer,
      },
      user.id,
      {
        treeId,
        personProfileId,
        isProfilePhoto: isProfilePhoto === 'true',
      },
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get media by ID' })
  findOne(@Param('id') id: string) {
    return this.mediaService.findById(id);
  }

  @Get('person/:personProfileId')
  @ApiOperation({ summary: 'Get media for a person' })
  findByPerson(@Param('personProfileId') personProfileId: string) {
    return this.mediaService.findByPerson(personProfileId);
  }

  @Get('tree/:treeId')
  @ApiOperation({ summary: 'Get media for a tree' })
  findByTree(@Param('treeId') treeId: string) {
    return this.mediaService.findByTree(treeId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete media' })
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.mediaService.delete(id, user.id);
  }
}
