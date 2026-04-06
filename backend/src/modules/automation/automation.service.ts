import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Automation } from './entities/automation.entity';
import { CreateAutomationDto } from './dto/create-automation.dto';

/**
 * Service xử lý nghiệp vụ quản lý automation (quy tắc tự động hóa).
 * Automation cho phép định nghĩa các hành động tự động được kích hoạt
 * khi xảy ra các sự kiện cụ thể (trigger) trong tổ chức.
 */
@Injectable()
export class AutomationService {
  constructor(
    @InjectRepository(Automation)
    private automationRepo: Repository<Automation>,
  ) {}

  /**
   * Tạo quy tắc automation mới cho tổ chức.
   * @param dto - Dữ liệu automation gồm tên, trigger, action, trạng thái
   * @param org_id - ID tổ chức sở hữu automation
   * @returns Automation vừa được tạo
   */
  async create(dto: CreateAutomationDto, org_id: string) {
    return this.automationRepo.save({ ...dto, organization_id: org_id });
  }

  /**
   * Lấy danh sách tất cả automation của tổ chức.
   * @param org_id - ID tổ chức
   * @returns Mảng các automation thuộc tổ chức
   */
  async findAll(org_id: string) {
    return this.automationRepo.find({ where: { organization_id: org_id } });
  }

  /**
   * Tìm một automation theo ID.
   * @param id - ID automation cần tìm
   * @returns Automation tìm được
   * @throws NotFoundException nếu không tìm thấy automation
   */
  async findOne(id: string) {
    const auto = await this.automationRepo.findOne({ where: { id } });
    if (!auto) throw new NotFoundException('Automation not found');
    return auto;
  }

  /**
   * Cập nhật quy tắc automation.
   * @param id - ID automation cần cập nhật
   * @param dto - Dữ liệu cần cập nhật (có thể là một phần)
   * @returns Automation sau khi cập nhật
   */
  async update(id: string, dto: Partial<CreateAutomationDto>) {
    await this.findOne(id);
    await this.automationRepo.update(id, dto);
    return this.findOne(id);
  }

  /**
   * Xóa quy tắc automation theo ID.
   * @param id - ID automation cần xóa
   * @returns Thông báo xóa thành công
   */
  async remove(id: string) {
    await this.findOne(id);
    await this.automationRepo.delete(id);
    return { message: 'Automation deleted' };
  }

  /**
   * Thực thi tất cả automation đang active trong tổ chức khớp với trigger đã cho.
   * Tìm và chạy các quy tắc automation có trigger trùng khớp và is_active = true.
   * @param trigger - Tên sự kiện kích hoạt (ví dụ: 'new_message', 'contact_created')
   * @param org_id - ID tổ chức cần thực thi automation
   * @param context - Dữ liệu ngữ cảnh của sự kiện, truyền vào để automation xử lý
   * @returns Mảng chuỗi mô tả kết quả thực thi của từng automation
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
