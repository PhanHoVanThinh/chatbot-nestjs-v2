import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conversation } from './entities/conversation.entity';

@Injectable()
export class ConversationsService {
  constructor(
    @InjectRepository(Conversation)
    private convRepo: Repository<Conversation>,
  ) {}

  async create(contact_id: string, org_id: string) {
    return this.convRepo.save({
      contact_id,
      organization_id: org_id,
      status: 'open',
    });
  }

  async findAll(org_id: string) {
    return this.convRepo.find({
      where: { organization_id: org_id },
      relations: ['contact'],
      order: { created_at: 'DESC' },
    });
  }

  async findOne(id: string, org_id: string) {
    const conv = await this.convRepo.findOne({
      where: { id, organization_id: org_id },
      relations: ['contact'],
    });
    if (!conv) throw new NotFoundException('Conversation not found');
    return conv;
  }

  async close(id: string, org_id: string) {
    await this.findOne(id, org_id);
    await this.convRepo.update(id, { status: 'closed' });
    return this.findOne(id, org_id);
  }
}
