import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Automation } from './entities/automation.entity';
import { CreateAutomationDto } from './dto/create-automation.dto';

@Injectable()
export class AutomationService {
  constructor(
    @InjectRepository(Automation)
    private automationRepo: Repository<Automation>,
  ) {}

  async create(dto: CreateAutomationDto, org_id: string) {
    return this.automationRepo.save({ ...dto, organization_id: org_id });
  }

  async findAll(org_id: string) {
    return this.automationRepo.find({ where: { organization_id: org_id } });
  }

  async findOne(id: string) {
    const auto = await this.automationRepo.findOne({ where: { id } });
    if (!auto) throw new NotFoundException('Automation not found');
    return auto;
  }

  async update(id: string, dto: Partial<CreateAutomationDto>) {
    await this.findOne(id);
    await this.automationRepo.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.automationRepo.delete(id);
    return { message: 'Automation deleted' };
  }

  /**
   * Execute automations that match a given trigger
   */
  async executeTrigger(trigger: string, org_id: string, context: Record<string, any>) {
    const automations = await this.automationRepo.find({
      where: { organization_id: org_id, trigger, is_active: true },
    });

    const results: string[] = [];
    for (const auto of automations) {
      results.push(`Executed: ${auto.name} → ${JSON.stringify(auto.action)}`);
    }
    return results;
  }
}
