import { Controller, Post, Body, Param, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { IsString } from 'class-validator';

class ChatDto {
  @IsString()
  message!: string;
}

class IndexProductDto {
  @IsString()
  product_id!: string;

  @IsString()
  name!: string;

  @IsString()
  description!: string;
}

@UseGuards(JwtAuthGuard)
@Controller('organizations/:orgId/ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  /**
   * POST /organizations/:orgId/ai/chat
   * RAG chatbot endpoint
   */
  @Post('chat')
  chat(@Body() dto: ChatDto, @Param('orgId') orgId: string) {
    return this.aiService.chat(dto.message, orgId).then((reply) => ({ reply }));
  }

  /**
   * POST /organizations/:orgId/ai/index
   * Index product for RAG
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
