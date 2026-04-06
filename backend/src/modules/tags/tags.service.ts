import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tag } from './entities/tag.entity';

@Injectable()
export class TagsService {
  constructor(
    @InjectRepository(Tag)
    private tagRepo: Repository<Tag>,
  ) {}

  async create(name: string, org_id: string) {
    return this.tagRepo.save({ name, organization_id: org_id });
  }

  async findAll(org_id: string) {
    return this.tagRepo.find({ where: { organization_id: org_id } });
  }

  async remove(id: string) {
    const tag = await this.tagRepo.findOne({ where: { id } });
    if (!tag) throw new NotFoundException('Tag not found');
    await this.tagRepo.delete(id);
    return { message: 'Tag deleted' };
  }
}
