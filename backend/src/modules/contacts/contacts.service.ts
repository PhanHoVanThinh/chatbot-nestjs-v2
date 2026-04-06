import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contact } from './entities/contact.entity';
import { Tag } from '../tags/entities/tag.entity';
import { CreateContactDto } from './dto/create-contact.dto';

/**
 * Service xử lý nghiệp vụ quản lý danh bạ khách hàng (Contact).
 * Hỗ trợ CRUD và gắn tag cho contact trong phạm vi tổ chức.
 */
@Injectable()
export class ContactsService {
  constructor(
    @InjectRepository(Contact)
    private contactRepo: Repository<Contact>,
    @InjectRepository(Tag)
    private tagRepo: Repository<Tag>,
  ) {}

  /**
   * Tạo contact mới trong tổ chức.
   * @param dto - Dữ liệu contact cần tạo
   * @param org_id - ID tổ chức sở hữu contact
   * @returns Contact vừa được tạo
   */
  async create(dto: CreateContactDto, org_id: string) {
    return this.contactRepo.save({ ...dto, organization_id: org_id });
  }

  /**
   * Lấy danh sách tất cả contact trong tổ chức.
   * @param org_id - ID tổ chức
   * @returns Mảng các contact thuộc tổ chức
   */
  async findAll(org_id: string) {
    return this.contactRepo.find({ where: { organization_id: org_id } });
  }

  /**
   * Tìm một contact theo ID trong phạm vi tổ chức.
   * @param id - ID contact cần tìm
   * @param org_id - ID tổ chức (để giới hạn phạm vi)
   * @returns Contact tìm được
   * @throws NotFoundException nếu không tìm thấy contact
   */
  async findOne(id: string, org_id: string) {
    const contact = await this.contactRepo.findOne({ where: { id, organization_id: org_id } });
    if (!contact) throw new NotFoundException('Contact not found');
    return contact;
  }

  /**
   * Cập nhật thông tin contact.
   * Tìm contact trước, sau đó cập nhật và trả về bản ghi mới nhất.
   * @param id - ID contact cần cập nhật
   * @param dto - Dữ liệu cần cập nhật (có thể là một phần)
   * @param org_id - ID tổ chức
   * @returns Contact sau khi cập nhật
   */
  async update(id: string, dto: Partial<CreateContactDto>, org_id: string) {
    await this.findOne(id, org_id);
    await this.contactRepo.update(id, dto);
    return this.findOne(id, org_id);
  }

  /**
   * Xóa contact theo ID.
   * @param id - ID contact cần xóa
   * @param org_id - ID tổ chức
   * @returns Thông báo xóa thành công
   */
  async remove(id: string, org_id: string) {
    await this.findOne(id, org_id);
    await this.contactRepo.delete(id);
    return { message: 'Contact deleted' };
  }

  /**
   * Gắn một tag vào contact.
   * @param contact_id - ID contact cần gắn tag
   * @param tag_id - ID tag cần gắn
   * @param org_id - ID tổ chức
   * @returns Contact sau khi được gắn tag
   * @throws NotFoundException nếu tag không tồn tại
   */
  async addTag(contact_id: string, tag_id: string, org_id: string) {
    const contact = await this.findOne(contact_id, org_id);
    const tag = await this.tagRepo.findOne({ where: { id: tag_id } });
    if (!tag) throw new NotFoundException('Tag not found');
    contact.tags = [...(contact.tags || []), tag];
    return this.contactRepo.save(contact);
  }
}
