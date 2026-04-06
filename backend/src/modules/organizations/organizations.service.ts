import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from './entities/organization.entity';
import { Member } from './entities/member.entity';
import { CreateOrganizationDto } from './dto/create-organization.dto';

/**
 * Service xử lý nghiệp vụ quản lý tổ chức (Organization).
 * Bao gồm tạo, tìm kiếm tổ chức và quản lý thành viên.
 */
@Injectable()
export class OrganizationsService {
  constructor(
    @InjectRepository(Organization)
    private orgRepo: Repository<Organization>,
    @InjectRepository(Member)
    private memberRepo: Repository<Member>,
  ) {}

  /**
   * Tạo tổ chức mới và thêm người tạo vào với vai trò owner.
   * @param dto - Dữ liệu tổ chức (tên tổ chức)
   * @param user_id - ID người dùng tạo tổ chức
   * @returns Tổ chức vừa được tạo
   */
  async create(dto: CreateOrganizationDto, user_id: string) {
    const org = await this.orgRepo.save({ name: dto.name, owner_id: user_id });
    await this.memberRepo.save({ user_id, organization_id: org.id, role: 'owner' });
    return org;
  }

  /**
   * Lấy danh sách tất cả tổ chức mà người dùng là thành viên.
   * Kèm theo vai trò của người dùng trong từng tổ chức.
   * @param user_id - ID người dùng cần tìm danh sách tổ chức
   * @returns Mảng các tổ chức kèm role của người dùng
   */
  async findAllByUser(user_id: string) {
    const memberships = await this.memberRepo.find({
      where: { user_id },
      relations: ['organization'],
    });
    return memberships.map((m) => ({ ...m.organization, role: m.role }));
  }

  /**
   * Tìm một tổ chức theo ID.
   * @param id - ID tổ chức cần tìm
   * @returns Tổ chức tìm được
   * @throws NotFoundException nếu không tìm thấy tổ chức
   */
  async findOne(id: string) {
    const org = await this.orgRepo.findOne({ where: { id } });
    if (!org) throw new NotFoundException('Organization not found');
    return org;
  }

  /**
   * Thêm thành viên mới vào tổ chức.
   * Chỉ owner hoặc admin mới có quyền thêm thành viên.
   * @param org_id - ID tổ chức
   * @param user_id - ID người dùng cần thêm vào
   * @param role - Vai trò của thành viên mới (mặc định: 'member')
   * @param requester_id - ID người thực hiện yêu cầu (cần là owner/admin)
   * @returns Bản ghi thành viên vừa được tạo
   * @throws ForbiddenException nếu người yêu cầu không có quyền
   */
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

  /**
   * Lấy danh sách thành viên của một tổ chức kèm thông tin user.
   * @param org_id - ID tổ chức cần lấy danh sách thành viên
   * @returns Mảng thành viên kèm thông tin user
   */
  async getMembers(org_id: string) {
    return this.memberRepo.find({ where: { organization_id: org_id }, relations: ['user'] });
  }
}
