import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tag } from './entities/tag.entity';

/**
 * Service xử lý nghiệp vụ quản lý tag (nhãn) trong tổ chức.
 * Tag được dùng để phân loại và gắn nhãn cho contact.
 */
@Injectable()
export class TagsService {
  constructor(
    @InjectRepository(Tag)
    private tagRepo: Repository<Tag>,
  ) {}

  /**
   * Tạo tag mới trong tổ chức.
   * @param name - Tên tag cần tạo
   * @param org_id - ID tổ chức sở hữu tag
   * @returns Tag vừa được tạo
   */
  async create(name: string, org_id: string) {
    return this.tagRepo.save({ name, organization_id: org_id });
  }

  /**
   * Lấy danh sách tất cả tag trong tổ chức.
   * @param org_id - ID tổ chức
   * @returns Mảng các tag thuộc tổ chức
   */
  async findAll(org_id: string) {
    return this.tagRepo.find({ where: { organization_id: org_id } });
  }

  /**
   * Xóa tag theo ID.
   * @param id - ID tag cần xóa
   * @returns Thông báo xóa thành công
   * @throws NotFoundException nếu tag không tồn tại
   */
  async remove(id: string) {
    const tag = await this.tagRepo.findOne({ where: { id } });
    if (!tag) throw new NotFoundException('Tag not found');
    await this.tagRepo.delete(id);
    return { message: 'Tag deleted' };
  }
}
