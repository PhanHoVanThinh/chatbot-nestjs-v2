import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from './entities/organization.entity';
import { Member } from './entities/member.entity';
import { CreateOrganizationDto } from './dto/create-organization.dto';

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectRepository(Organization)
    private orgRepo: Repository<Organization>,
    @InjectRepository(Member)
    private memberRepo: Repository<Member>,
  ) {}

  async create(dto: CreateOrganizationDto, user_id: string) {
    const org = await this.orgRepo.save({ name: dto.name, owner_id: user_id });
    await this.memberRepo.save({ user_id, organization_id: org.id, role: 'owner' });
    return org;
  }

  async findAllByUser(user_id: string) {
    const memberships = await this.memberRepo.find({
      where: { user_id },
      relations: ['organization'],
    });
    return memberships.map((m) => ({ ...m.organization, role: m.role }));
  }

  async findOne(id: string) {
    const org = await this.orgRepo.findOne({ where: { id } });
    if (!org) throw new NotFoundException('Organization not found');
    return org;
  }

  async addMember(org_id: string, user_id: string, role: string, requester_id: string) {
    const requester = await this.memberRepo.findOne({
      where: { organization_id: org_id, user_id: requester_id },
    });
    if (!requester || !['owner', 'admin'].includes(requester.role)) {
      throw new ForbiddenException('Not authorized');
    }
    const memberRole = (role || 'member') as 'owner' | 'admin' | 'member';
    return this.memberRepo.save({ user_id, organization_id: org_id, role: memberRole });
  }

  async getMembers(org_id: string) {
    return this.memberRepo.find({ where: { organization_id: org_id }, relations: ['user'] });
  }
}
