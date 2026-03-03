import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';
import * as fs from 'fs/promises';
import { Media } from './media.entity';

@Injectable()
export class MediaService {
  private readonly uploadDir: string;

  constructor(
    @InjectRepository(Media)
    private readonly mediaRepository: Repository<Media>,
    private readonly configService: ConfigService,
  ) {
    this.uploadDir = this.configService.get<string>('UPLOAD_DIR', './uploads');
  }

  async upload(
    file: { originalname: string; mimetype: string; size: number; buffer: Buffer },
    uploaderId: string,
    options?: { personProfileId?: string; treeId?: string; isProfilePhoto?: boolean },
  ): Promise<Media> {
    const ext = path.extname(file.originalname);
    const fileName = `${uuidv4()}${ext}`;
    const storagePath = path.join(this.uploadDir, fileName);

    // Ensure upload directory exists
    await fs.mkdir(this.uploadDir, { recursive: true });
    await fs.writeFile(storagePath, file.buffer);

    const media = this.mediaRepository.create({
      uploaderId,
      fileName,
      originalName: file.originalname,
      mimeType: file.mimetype,
      fileSize: file.size,
      storagePath,
      personProfileId: options?.personProfileId,
      treeId: options?.treeId,
      isProfilePhoto: options?.isProfilePhoto || false,
    });

    return this.mediaRepository.save(media);
  }

  async findById(id: string): Promise<Media> {
    const media = await this.mediaRepository.findOne({ where: { id } });
    if (!media) throw new NotFoundException('Media not found');
    return media;
  }

  async findByPerson(personProfileId: string): Promise<Media[]> {
    return this.mediaRepository.find({
      where: { personProfileId },
      order: { createdAt: 'DESC' },
    });
  }

  async findByTree(treeId: string): Promise<Media[]> {
    return this.mediaRepository.find({
      where: { treeId },
      order: { createdAt: 'DESC' },
    });
  }

  async delete(id: string, uploaderId: string): Promise<void> {
    const media = await this.findById(id);
    if (media.uploaderId !== uploaderId) {
      throw new NotFoundException('Media not found');
    }

    // Delete physical file
    try {
      await fs.unlink(media.storagePath);
      if (media.thumbnailPath) {
        await fs.unlink(media.thumbnailPath);
      }
    } catch {
      // File may already be deleted
    }

    await this.mediaRepository.delete(id);
  }
}
