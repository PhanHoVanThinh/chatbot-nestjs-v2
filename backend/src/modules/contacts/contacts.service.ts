import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contact } from './entities/contact.entity';
import { Tag } from '../tags/entities/tag.entity';
import { CreateContactDto } from './dto/create-contact.dto';

@Injectable()
export class ContactsService {
  constructor(
    @InjectRepository(Contact)
    private contactRepo: Repository<Contact>,
    @InjectRepository(Tag)
    private tagRepo: Repository<Tag>,
  ) {}

  async create(dto: CreateContactDto, org_id: string) {
    return this.contactRepo.save({ ...dto, organization_id: org_id });
  }

  async findAll(org_id: string) {
    return this.contactRepo.find({ where: { organization_id: org_id } });
  }

  async findOne(id: string, org_id: string) {
    const contact = await this.contactRepo.findOne({ where: { id, organization_id: org_id } });
    if (!contact) throw new NotFoundException('Contact not found');
    return contact;
  }

  async update(id: string, dto: Partial<CreateContactDto>, org_id: string) {
    await this.findOne(id, org_id);
    await this.contactRepo.update(id, dto);
    return this.findOne(id, org_id);
  }

  async remove(id: string, org_id: string) {
    await this.findOne(id, org_id);
    await this.contactRepo.delete(id);
    return { message: 'Contact deleted' };
  }

  async addTag(contact_id: string, tag_id: string, org_id: string) {
    const contact = await this.findOne(contact_id, org_id);
    const tag = await this.tagRepo.findOne({ where: { id: tag_id } });
    if (!tag) throw new NotFoundException('Tag not found');
    contact.tags = [...(contact.tags || []), tag];
    return this.contactRepo.save(contact);
  }
}
