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
import { AutomationService } from './automation.service';
import { CreateAutomationDto } from './dto/create-automation.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * Controller quản lý các endpoint liên quan đến automation (quy tắc tự động hóa).
 * Tất cả routes yêu cầu xác thực JWT và nằm trong phạm vi tổ chức.
 * Base route: /api/organizations/:orgId/automations
 */
@UseGuards(JwtAuthGuard)
@Controller('organizations/:orgId/automations')
export class AutomationController {
  constructor(private readonly automationService: AutomationService) {}

  /**
   * Tạo quy tắc automation mới cho tổ chức.
   * POST /api/organizations/:orgId/automations
   * @param dto - Dữ liệu automation cần tạo (trigger, action, name, trạng thái)
   * @param orgId - ID tổ chức từ URL param
   */
  @Post()
  create(@Body() dto: CreateAutomationDto, @Param('orgId') orgId: string) {
    return this.automationService.create(dto, orgId);
  }

  /**
   * Lấy danh sách tất cả automation của tổ chức.
   * GET /api/organizations/:orgId/automations
   * @param orgId - ID tổ chức từ URL param
   */
  @Get()
  findAll(@Param('orgId') orgId: string) {
    return this.automationService.findAll(orgId);
  }

  /**
   * Lấy thông tin chi tiết một quy tắc automation.
   * GET /api/organizations/:orgId/automations/:id
   * @param id - ID automation
   */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.automationService.findOne(id);
  }

  /**
   * Cập nhật quy tắc automation.
   * PUT /api/organizations/:orgId/automations/:id
   * @param id - ID automation cần cập nhật
   * @param dto - Dữ liệu cập nhật
   */
  @Put(':id')
  update(@Param('id') id: string, @Body() dto: CreateAutomationDto) {
    return this.automationService.update(id, dto);
  }

  /**
   * Xóa quy tắc automation.
   * DELETE /api/organizations/:orgId/automations/:id
   * @param id - ID automation cần xóa
   */
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.automationService.remove(id);
  }
}
