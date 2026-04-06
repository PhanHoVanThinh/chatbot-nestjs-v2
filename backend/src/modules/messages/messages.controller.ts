import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * Controller quản lý các endpoint liên quan đến tin nhắn trong hội thoại.
 * Tất cả routes yêu cầu xác thực JWT.
 * Base route: /api/conversations/:convId/messages
 */
@UseGuards(JwtAuthGuard)
@Controller('conversations/:convId/messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  /**
   * Gửi tin nhắn mới vào hội thoại.
   * POST /api/conversations/:convId/messages
   * @param convId - ID hội thoại từ URL param
   * @param body - Object chứa content (nội dung) và sender_type (loại người gửi)
   */
  @Post()
  create(
    @Param('convId') convId: string,
    @Body() body: { content: string; sender_type?: 'user' | 'bot' | 'customer' },
  ) {
    return this.messagesService.create(
      convId,
      body.content,
      body.sender_type || 'user',
    );
  }

  /**
   * Lấy toàn bộ tin nhắn trong hội thoại theo thứ tự thời gian.
   * GET /api/conversations/:convId/messages
   * @param convId - ID hội thoại từ URL param
   */
  @Get()
  findAll(@Param('convId') convId: string) {
    return this.messagesService.findAll(convId);
  }
}
