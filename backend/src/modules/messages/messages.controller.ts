import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('conversations/:convId/messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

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

  @Get()
  findAll(@Param('convId') convId: string) {
    return this.messagesService.findAll(convId);
  }
}
