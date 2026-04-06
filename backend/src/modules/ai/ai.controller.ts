import { Controller, Post, Body, Param, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { IsString } from 'class-validator';

/**
 * DTO cho endpoint chat AI.
 */
class ChatDto {
  @IsString()
  message!: string;
}

/**
 * DTO cho endpoint index sản phẩm vào RAG.
 */
class IndexProductDto {
  @IsString()
  product_id!: string;

  @IsString()
  name!: string;

  @IsString()
  description!: string;
}

/**
 * Controller quản lý các endpoint liên quan đến AI (RAG chatbot và indexing).
 * Tất cả routes yêu cầu xác thực JWT.
 * Base route: /api/organizations/:orgId/ai
 */
@UseGuards(JwtAuthGuard)
@Controller('organizations/:orgId/ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  /**
   * Gửi câu hỏi và nhận câu trả lời từ RAG chatbot.
   * Bot sẽ tìm kiếm các sản phẩm liên quan trong tổ chức và sinh câu trả lời.
   * POST /api/organizations/:orgId/ai/chat
   * @param dto - Object chứa message (câu hỏi của người dùng)
   * @param orgId - ID tổ chức để tìm đúng dữ liệu sản phẩm
   * @returns Object chứa reply (câu trả lời của AI)
   */
  @Post('chat')
  chat(@Body() dto: ChatDto, @Param('orgId') orgId: string) {
    return this.aiService.chat(dto.message, orgId).then((reply) => ({ reply }));
  }

  /**
   * Index một sản phẩm vào hệ thống RAG bằng cách tạo vector embedding.
   * Cần gọi để cập nhật dữ liệu RAG khi thêm hoặc sửa sản phẩm.
   * POST /api/organizations/:orgId/ai/index
   * @param dto - Thông tin sản phẩm cần index (product_id, name, description)
   * @returns Thông báo kết quả index
   */
  @Post('index')
  index(@Body() dto: IndexProductDto) {
    return this.aiService.indexProduct(
      dto.product_id,
      dto.name,
      dto.description,
    );
  }
}
