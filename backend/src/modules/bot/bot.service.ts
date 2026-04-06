import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BotConfig } from './entities/bot-config.entity';
import { CreateBotConfigDto } from './dto/create-bot-config.dto';

@Injectable()
export class BotService {
  constructor(
    @InjectRepository(BotConfig)
    private botConfigRepo: Repository<BotConfig>,
  ) {}

  async create(dto: CreateBotConfigDto, org_id: string) {
    return this.botConfigRepo.save({
      ...dto,
      organization_id: org_id,
      model: dto.model || 'gemini',
    });
  }

  async findAll(org_id: string) {
    return this.botConfigRepo.find({ where: { organization_id: org_id } });
  }

  async findOne(id: string, org_id: string) {
    const bot = await this.botConfigRepo.findOne({ where: { id, organization_id: org_id } });
    if (!bot) throw new NotFoundException('Bot config not found');
    return bot;
  }

  async update(id: string, dto: Partial<CreateBotConfigDto>, org_id: string) {
    await this.findOne(id, org_id);
    await this.botConfigRepo.update(id, dto);
    return this.findOne(id, org_id);
  }

  async remove(id: string, org_id: string) {
    await this.findOne(id, org_id);
    await this.botConfigRepo.delete(id);
    return { message: 'Bot config deleted' };
  }
}
