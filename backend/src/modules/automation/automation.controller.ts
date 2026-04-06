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

@UseGuards(JwtAuthGuard)
@Controller('organizations/:orgId/automations')
export class AutomationController {
  constructor(private readonly automationService: AutomationService) {}

  @Post()
  create(@Body() dto: CreateAutomationDto, @Param('orgId') orgId: string) {
    return this.automationService.create(dto, orgId);
  }

  @Get()
  findAll(@Param('orgId') orgId: string) {
    return this.automationService.findAll(orgId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.automationService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: CreateAutomationDto) {
    return this.automationService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.automationService.remove(id);
  }
}
