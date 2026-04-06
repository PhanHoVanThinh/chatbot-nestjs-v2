import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conversation } from './entities/conversation.entity';

/**
 * Service xử lý nghiệp vụ quản lý cuộc hội thoại (Conversation).
 * Mỗi cuộc hội thoại liên kết với một contact trong tổ chức.
 */
@Injectable()
export class ConversationsService {
  constructor(
    @InjectRepository(Conversation)
    private convRepo: Repository<Conversation>,
  ) {}

  /**
   * Tạo cuộc hội thoại mới với trạng thái 'open'.
   * @param contact_id - ID contact liên kết với hội thoại
   * @param org_id - ID tổ chức sở hữu hội thoại
   * @returns Hội thoại vừa được tạo
   */
  async create(contact_id: string, org_id: string) {
    return this.convRepo.save({
      contact_id,
      organization_id: org_id,
      status: 'open',
    });
  }

  /**
   * Lấy danh sách tất cả hội thoại trong tổ chức, sắp xếp mới nhất trước.
   * Kèm theo thông tin contact liên kết.
   * @param org_id - ID tổ chức
   * @returns Mảng hội thoại kèm thông tin contact, sắp xếp theo thời gian tạo giảm dần
   */
  async findAll(org_id: string) {
    return this.convRepo.find({
      where: { organization_id: org_id },
      relations: ['contact'],
      order: { created_at: 'DESC' },
    });
  }

  /**
   * Tìm một hội thoại theo ID trong phạm vi tổ chức.
   * @param id - ID hội thoại cần tìm
   * @param org_id - ID tổ chức (để giới hạn phạm vi)
   * @returns Hội thoại kèm thông tin contact
   * @throws NotFoundException nếu không tìm thấy hội thoại
   */
  async findOne(id: string, org_id: string) {
    const conv = await this.convRepo.findOne({
      where: { id, organization_id: org_id },
      relations: ['contact'],
    });
    if (!conv) throw new NotFoundException('Conversation not found');
    return conv;
  }

  /**
   * Đóng hội thoại, chuyển trạng thái từ 'open' sang 'closed'.
   * @param id - ID hội thoại cần đóng
   * @param org_id - ID tổ chức
   * @returns Hội thoại sau khi được đóng
   */
  async close(id: string, org_id: string) {
    await this.findOne(id, org_id);
    await this.convRepo.update(id, { status: 'closed' });
    return this.findOne(id, org_id);
  }
}
