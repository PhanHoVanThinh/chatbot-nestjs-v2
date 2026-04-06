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

@UseGuards(JwtAuthGuard)
@Controller('organizations/:orgId/conversations')
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Post()
  create(@Body() body: { contact_id: string }, @Param('orgId') orgId: string) {
    return this.conversationsService.create(body.contact_id, orgId);
  }

  @Get()
  findAll(@Param('orgId') orgId: string) {
    return this.conversationsService.findAll(orgId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Param('orgId') orgId: string) {
    return this.conversationsService.findOne(id, orgId);
  }

  @Patch(':id/close')
  close(@Param('id') id: string, @Param('orgId') orgId: string) {
    return this.conversationsService.close(id, orgId);
  }
}
