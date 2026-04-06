import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BotConfig } from './entities/bot-config.entity';
import { CreateBotConfigDto } from './dto/create-bot-config.dto';

/**
 * Service xử lý nghiệp vụ quản lý cấu hình bot.
 * Mỗi tổ chức có thể tạo nhiều bot với các cấu hình khác nhau (model, system prompt, v.v.).
 */
@Injectable()
export class BotService {
  constructor(
    @InjectRepository(BotConfig)
    private botConfigRepo: Repository<BotConfig>,
  ) {}

  /**
   * Tạo cấu hình bot mới cho tổ chức.
   * Mặc định sử dụng model 'gemini' nếu không được chỉ định.
   * @param dto - Dữ liệu cấu hình bot cần tạo
   * @param org_id - ID tổ chức sở hữu bot
   * @returns Cấu hình bot vừa được tạo
   */
  async create(dto: CreateBotConfigDto, org_id: string) {
    return this.botConfigRepo.save({
      ...dto,
      organization_id: org_id,
      model: dto.model || 'gemini',
    });
  }

  /**
   * Lấy danh sách tất cả cấu hình bot của tổ chức.
   * @param org_id - ID tổ chức
   * @returns Mảng các cấu hình bot thuộc tổ chức
   */
  async findAll(org_id: string) {
    return this.botConfigRepo.find({ where: { organization_id: org_id } });
  }

  /**
   * Tìm một cấu hình bot theo ID trong phạm vi tổ chức.
   * @param id - ID cấu hình bot cần tìm
   * @param org_id - ID tổ chức (để giới hạn phạm vi)
   * @returns Cấu hình bot tìm được
   * @throws NotFoundException nếu không tìm thấy cấu hình bot
   */
  async findOne(id: string, org_id: string) {
    const bot = await this.botConfigRepo.findOne({ where: { id, organization_id: org_id } });
    if (!bot) throw new NotFoundException('Bot config not found');
    return bot;
  }

  /**
   * Cập nhật cấu hình bot.
   * @param id - ID cấu hình bot cần cập nhật
   * @param dto - Dữ liệu cần cập nhật (có thể là một phần)
   * @param org_id - ID tổ chức
   * @returns Cấu hình bot sau khi cập nhật
   */
  async update(id: string, dto: Partial<CreateBotConfigDto>, org_id: string) {
    await this.findOne(id, org_id);
    await this.botConfigRepo.update(id, dto);
    return this.findOne(id, org_id);
  }

  /**
   * Xóa cấu hình bot theo ID.
   * @param id - ID cấu hình bot cần xóa
   * @param org_id - ID tổ chức
   * @returns Thông báo xóa thành công
   */
  async remove(id: string, org_id: string) {
    await this.findOne(id, org_id);
    await this.botConfigRepo.delete(id);
    return { message: 'Bot config deleted' };
  }
}
