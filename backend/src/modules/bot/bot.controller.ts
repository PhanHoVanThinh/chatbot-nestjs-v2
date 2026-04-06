import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { BotService } from './bot.service';
import { CreateBotConfigDto } from './dto/create-bot-config.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * Controller quản lý các endpoint liên quan đến cấu hình bot.
 * Tất cả routes yêu cầu xác thực JWT và nằm trong phạm vi tổ chức.
 * Base route: /api/organizations/:orgId/bots
 */
@UseGuards(JwtAuthGuard)
@Controller('organizations/:orgId/bots')
export class BotController {
  constructor(private readonly botService: BotService) {}

  /**
   * Tạo cấu hình bot mới cho tổ chức.
   * POST /api/organizations/:orgId/bots
   * @param dto - Dữ liệu cấu hình bot cần tạo
   * @param orgId - ID tổ chức từ URL param
   */
  @Post()
  create(@Body() dto: CreateBotConfigDto, @Param('orgId') orgId: string) {
    return this.botService.create(dto, orgId);
  }

  /**
   * Lấy danh sách tất cả cấu hình bot trong tổ chức.
   * GET /api/organizations/:orgId/bots
   * @param orgId - ID tổ chức từ URL param
   */
  @Get()
  findAll(@Param('orgId') orgId: string) {
    return this.botService.findAll(orgId);
  }

  /**
   * Lấy thông tin chi tiết một cấu hình bot.
   * GET /api/organizations/:orgId/bots/:id
   * @param id - ID cấu hình bot
   * @param orgId - ID tổ chức từ URL param
   */
  @Get(':id')
  findOne(@Param('id') id: string, @Param('orgId') orgId: string) {
    return this.botService.findOne(id, orgId);
  }

  /**
   * Cập nhật cấu hình bot.
   * PUT /api/organizations/:orgId/bots/:id
   * @param id - ID cấu hình bot cần cập nhật
   * @param orgId - ID tổ chức từ URL param
   * @param dto - Dữ liệu cập nhật
   */
  @Put(':id')
  update(
    @Param('id') id: string,
    @Param('orgId') orgId: string,
    @Body() dto: CreateBotConfigDto,
  ) {
    return this.botService.update(id, dto, orgId);
  }

  /**
   * Xóa cấu hình bot.
   * DELETE /api/organizations/:orgId/bots/:id
   * @param id - ID cấu hình bot cần xóa
   * @param orgId - ID tổ chức từ URL param
   */
  @Delete(':id')
  remove(@Param('id') id: string, @Param('orgId') orgId: string) {
    return this.botService.remove(id, orgId);
  }
}
