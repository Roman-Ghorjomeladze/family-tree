import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { Response } from 'express';
import { GedcomService } from './gedcom.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/user.entity';

@ApiTags('GEDCOM')
@ApiBearerAuth()
@Controller('gedcom')
export class GedcomController {
  constructor(private readonly gedcomService: GedcomService) {}

  @Post('import')
  @ApiOperation({ summary: 'Import a GEDCOM file' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async importGedcom(
    @CurrentUser() user: User,
    @UploadedFile() file: Express.Multer.File,
    @Body('treeName') treeName: string,
  ) {
    const content = file.buffer.toString('utf-8');
    return this.gedcomService.importGedcom(
      user.id,
      treeName || 'Imported Tree',
      content,
    );
  }

  @Get('export/:treeId')
  @ApiOperation({ summary: 'Export a tree as GEDCOM' })
  async exportGedcom(
    @Param('treeId') treeId: string,
    @Res() res: Response,
  ) {
    const gedcomContent = await this.gedcomService.exportGedcom(treeId);

    res.set({
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `attachment; filename="family-tree-${treeId}.ged"`,
    });
    res.send(gedcomContent);
  }
}
