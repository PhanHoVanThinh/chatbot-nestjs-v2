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

@UseGuards(JwtAuthGuard)
@Controller('organizations/:orgId/bots')
export class BotController {
  constructor(private readonly botService: BotService) {}

  @Post()
  create(@Body() dto: CreateBotConfigDto, @Param('orgId') orgId: string) {
    return this.botService.create(dto, orgId);
  }

  @Get()
  findAll(@Param('orgId') orgId: string) {
    return this.botService.findAll(orgId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Param('orgId') orgId: string) {
    return this.botService.findOne(id, orgId);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Param('orgId') orgId: string,
    @Body() dto: CreateBotConfigDto,
  ) {
    return this.botService.update(id, dto, orgId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Param('orgId') orgId: string) {
    return this.botService.remove(id, orgId);
  }
}
