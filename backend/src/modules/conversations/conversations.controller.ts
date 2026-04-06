import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * Controller quản lý các endpoint liên quan đến hội thoại (Conversation).
 * Tất cả routes yêu cầu xác thực JWT và nằm trong phạm vi tổ chức.
 * Base route: /api/organizations/:orgId/conversations
 */
@UseGuards(JwtAuthGuard)
@Controller('organizations/:orgId/conversations')
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  /**
   * Tạo hội thoại mới với contact trong tổ chức.
   * POST /api/organizations/:orgId/conversations
   * @param body - Object chứa contact_id liên kết hội thoại
   * @param orgId - ID tổ chức từ URL param
   */
  @Post()
  create(@Body() body: { contact_id: string }, @Param('orgId') orgId: string) {
    return this.conversationsService.create(body.contact_id, orgId);
  }

  /**
   * Lấy danh sách tất cả hội thoại trong tổ chức.
   * GET /api/organizations/:orgId/conversations
   * @param orgId - ID tổ chức từ URL param
   */
  @Get()
  findAll(@Param('orgId') orgId: string) {
    return this.conversationsService.findAll(orgId);
  }

  /**
   * Lấy thông tin chi tiết một hội thoại.
   * GET /api/organizations/:orgId/conversations/:id
   * @param id - ID hội thoại
   * @param orgId - ID tổ chức từ URL param
   */
  @Get(':id')
  findOne(@Param('id') id: string, @Param('orgId') orgId: string) {
    return this.conversationsService.findOne(id, orgId);
  }

  /**
   * Đóng hội thoại, chuyển trạng thái sang 'closed'.
   * PATCH /api/organizations/:orgId/conversations/:id/close
   * @param id - ID hội thoại cần đóng
   * @param orgId - ID tổ chức từ URL param
   */
  @Patch(':id/close')
  close(@Param('id') id: string, @Param('orgId') orgId: string) {
    return this.conversationsService.close(id, orgId);
  }
}
