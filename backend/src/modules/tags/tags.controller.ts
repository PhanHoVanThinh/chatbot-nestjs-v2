import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { TagsService } from './tags.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * Controller quản lý các endpoint liên quan đến tag (nhãn phân loại).
 * Tất cả routes yêu cầu xác thực JWT và nằm trong phạm vi tổ chức.
 * Base route: /api/organizations/:orgId/tags
 */
@UseGuards(JwtAuthGuard)
@Controller('organizations/:orgId/tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  /**
   * Tạo tag mới trong tổ chức.
   * POST /api/organizations/:orgId/tags
   * @param body - Object chứa name của tag cần tạo
   * @param orgId - ID tổ chức từ URL param
   */
  @Post()
  create(@Body() body: { name: string }, @Param('orgId') orgId: string) {
    return this.tagsService.create(body.name, orgId);
  }

  /**
   * Lấy danh sách tất cả tag trong tổ chức.
   * GET /api/organizations/:orgId/tags
   * @param orgId - ID tổ chức từ URL param
   */
  @Get()
  findAll(@Param('orgId') orgId: string) {
    return this.tagsService.findAll(orgId);
  }

  /**
   * Xóa tag theo ID.
   * DELETE /api/organizations/:orgId/tags/:id
   * @param id - ID tag cần xóa
   */
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tagsService.remove(id);
  }
}
